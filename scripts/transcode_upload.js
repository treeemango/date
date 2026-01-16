#!/usr/bin/env node
// Transcode a local video file with ffmpeg and upload to Supabase storage.
// Requires: ffmpeg installed and in PATH, and env SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY set.
// Usage: node transcode_upload.js <inputFile> <bucket> <destPath> <bitrateKbps>

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

const [,, inputFile, bucketArg, destPathArg, bitrateKbps = '1500'] = process.argv;
const bucket = bucketArg || process.env.USER_MEDIA_BUCKET || process.env.SUPABASE_BUCKET || 'user-media';
const destPath = destPathArg;
if(!inputFile || !destPath){
  console.log('Usage: node transcode_upload.js <inputFile> <bucket?> <destPath> <bitrateKbps>');
  process.exit(1);
}

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY;
if(!SUPABASE_URL || !SUPABASE_KEY){
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in env.');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

(async ()=>{
  try{
    const ext = path.extname(inputFile);
    const tmpOut = `${inputFile}.transcoded${ext}`;
    // Transcode using ffmpeg with target bitrate (kbps)
    console.log('Transcoding', inputFile, '->', tmpOut, `at ${bitrateKbps} kbps`);
    const ffmpegCmd = `ffmpeg -y -i "${inputFile}" -c:v libx264 -b:v ${bitrateKbps}k -preset veryfast -maxrate ${bitrateKbps}k -bufsize ${parseInt(bitrateKbps)*2}k -vf scale='trunc(min(1280,iw)/2)*2:trunc(min(720,ih)/2)*2' -c:a aac -b:a 96k "${tmpOut}"`;
    execSync(ffmpegCmd, { stdio: 'inherit' });

    const fileBuffer = fs.readFileSync(tmpOut);
    console.log('Uploading to bucket', bucket, 'path', destPath);
    const { data, error } = await supabase.storage.from(bucket).upload(destPath, fileBuffer, { upsert: true });
    if(error) throw error;

    // get public or signed url for the uploaded file
    let publicUrl = null;
    try{
      const { data: pu } = supabase.storage.from(bucket).getPublicUrl(destPath);
      if(pu && pu.publicUrl) publicUrl = pu.publicUrl;
    }catch(e){}

    // If bucket is private, create a short signed URL
    if(!publicUrl){
      try{
        const { data: signed } = await supabase.storage.from(bucket).createSignedUrl(destPath, 60 * 60); // 1 hour
        if(signed && signed.signedURL) publicUrl = signed.signedURL;
      }catch(e){}
    }

    // Output JSON with upload metadata for automation
    const out = {
      bucket,
      path: destPath,
      data,
      url: publicUrl
    };
    console.log(JSON.stringify(out));

    // cleanup
    fs.unlinkSync(tmpOut);
    process.exit(0);
  }catch(err){
    console.error('Error:', err.message || err);
    process.exit(1);
  }
})();
