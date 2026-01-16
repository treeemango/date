#!/usr/bin/env node
// Worker that polls media_transcode_jobs and processes them.
// Requires: ffmpeg installed, SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY env vars.

const { execSync, spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY;
if(!SUPABASE_URL || !SUPABASE_KEY){
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in env.');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function pollOnce(){
  try{
    // fetch one pending job
    const { data: jobs, error: jErr } = await supabase
      .from('media_transcode_jobs')
      .select('*')
      .eq('status','pending')
      .order('created_at', { ascending: true })
      .limit(1);
    if(jErr) throw jErr;
    if(!jobs || jobs.length === 0) return null;
    return jobs[0];
  }catch(e){
    console.error('Poll error', e.message || e);
    return null;
  }
}

async function markJob(id, changes){
  await supabase.from('media_transcode_jobs').update(changes).eq('id', id);
}

async function processJob(job){
  const tmpIn = path.join(require('os').tmpdir(), `job-${job.id}-in${path.extname(job.src_path)}`);
  try{
    await markJob(job.id, { status: 'processing', started_at: new Date().toISOString(), attempts: job.attempts + 1 });

    // create signed URL for source (short-lived)
    const srcBucket = job.src_bucket || process.env.PRIVATE_MEDIA_BUCKET || process.env.USER_MEDIA_BUCKET || 'private-media';
    const destBucket = job.dest_bucket || process.env.USER_MEDIA_BUCKET || 'user-media';
    const { data: signed, error: sErr } = await supabase.storage.from(srcBucket).createSignedUrl(job.src_path, 60*10);
    if(sErr) throw sErr;
    if(!signed || !signed.signedURL) throw new Error('Failed to create signed URL for source');

    // download using curl
    console.log('Downloading', signed.signedURL);
    execSync(`curl -s -L "${signed.signedURL}" -o "${tmpIn}"`);

    // call transcode_upload.js to transcode and upload
    const bitrate = job.target_bitrate_kbps || 1500;
    const workerCmd = `node "${path.join(process.cwd(), 'scripts', 'transcode_upload.js')}" "${tmpIn}" "${destBucket}" "${job.dest_path}" ${bitrate}`;
    console.log('Running:', workerCmd);
    const output = execSync(workerCmd, { encoding: 'utf8', stdio: 'pipe' });
    // expect last line to be JSON with upload metadata
    const lines = output.trim().split(/\r?\n/);
    const last = lines[lines.length-1];
    let uploadResult = null;
    try{ uploadResult = JSON.parse(last); }catch(e){ console.warn('Could not parse worker output JSON, output was:', last); }

    // update media row if exists
    if(job.media_id){
      const updates = {};
      if(uploadResult && uploadResult.url) {
        updates.url = uploadResult.url;
        updates.compressed_url = uploadResult.url;
      }
      if(uploadResult && uploadResult.path) {
        updates.path = uploadResult.path;
        updates.compressed_path = uploadResult.path;
      } else {
        updates.compressed_path = job.dest_path;
        updates.path = job.dest_path;
      }
      updates.compressed = true;

      await supabase.from('media').update(updates).eq('id', job.media_id);

      // remove original source object from storage (best-effort)
      try{
        await supabase.storage.from(srcBucket).remove([job.src_path]);
      }catch(e){ console.warn('Failed to remove original object:', e.message || e); }
    }

    // mark job completed
    await markJob(job.id, { status: 'completed', finished_at: new Date().toISOString() });
    console.log('Job completed:', job.id);
  }catch(err){
    console.error('Job failed:', job.id, err.message || err);
    await markJob(job.id, { status: 'failed', last_error: (err.message||String(err)).slice(0,1000), finished_at: new Date().toISOString() });
  }finally{
    try{ if(fs.existsSync(tmpIn)) fs.unlinkSync(tmpIn); }catch(e){}
  }
}

(async ()=>{
  console.log('Media worker starting, polling for jobs...');
  while(true){
    const job = await pollOnce();
    if(job){
      await processJob(job);
    } else {
      await new Promise(r=>setTimeout(r, 5000));
    }
  }
})();
