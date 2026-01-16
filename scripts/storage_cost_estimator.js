#!/usr/bin/env node
// Simple storage+egress cost estimator
// Usage: node storage_cost_estimator.js <activeUsers> <avgMinutesPerUserPerMonth> <avgBitrateKbps> <retentionDays> <storagePerGbPerMonth> <egressPerGb>

const [,, aUsers, aMin, bitrateKbps, retentionDays, storagePerGb = '0.02', egressPerGb = '0.08'] = process.argv;
if(!aUsers || !aMin || !bitrateKbps || !retentionDays){
  console.log('Usage: node storage_cost_estimator.js <activeUsers> <avgMinutesPerUserPerMonth> <avgBitrateKbps> <retentionDays> <storagePerGbPerMonth> <egressPerGb>');
  process.exit(1);
}

const users = parseInt(aUsers,10);
const minutes = parseFloat(aMin);
const bitrate = parseFloat(bitrateKbps); // in kbps
const retention = parseInt(retentionDays,10);
const storagePrice = parseFloat(storagePerGb);
const egressPrice = parseFloat(egressPerGb);

// bytes per second = kbps * 1000 / 8
const bytesPerSec = bitrate * 1000 / 8;
const bytesPerMin = bytesPerSec * 60;
const monthlyBytesPerUser = bytesPerMin * minutes;
const monthlyGbPerUser = monthlyBytesPerUser / (1024**3);
const totalMonthlyGb = monthlyGbPerUser * users;
const storageCost = totalMonthlyGb * storagePrice;

// Estimated egress: assume each stored minute is streamed once per retention period (conservative)
// monthly egress GB = totalMonthlyGb * (30/retention)  (approx)
const monthlyEgressGb = totalMonthlyGb * (30 / Math.max(retention,1));
const egressCost = monthlyEgressGb * egressPrice;

console.log('Estimate parameters:');
console.log({ users, minutes, bitrateKbps: bitrate, retentionDays: retention, storagePricePerGb, egressPrice });
console.log('---');
console.log(`Estimated storage (GB/month): ${totalMonthlyGb.toFixed(3)} GB`);
console.log(`Estimated storage cost/month: $${storageCost.toFixed(2)}`);
console.log(`Estimated egress (GB/month): ${monthlyEgressGb.toFixed(3)} GB`);
console.log(`Estimated egress cost/month: $${egressCost.toFixed(2)}`);
console.log('Total estimated cost/month:', `$${(storageCost + egressCost).toFixed(2)}`);

console.log('\nNotes:');
console.log('- This is a simple estimator. Real costs vary by provider, CDN cache hit rate, and user behavior.');
console.log('- Reduce costs by lowering bitrate, retention, or moving older files to cold storage.');
