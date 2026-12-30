'use strict';
const AGENT_ID='agent_7901m5zew3zkegbvze1mbd6zjvcm';
// Route only the private iCards browser demo to its published test branch.
const BRANCH_ID='agtbrch_1801mb2rdsmjfjh9cznn3e8m0d71';
const KUWAITI_VERSION='agtvrsn_3301mb3v321fe3hr770206gqkc07';
module.exports=async function handler(req,res){
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  if(req.method!=='POST'){res.setHeader('Allow','POST');return res.status(405).json({error:'Method not allowed'});}
  let body=req.body||{};if(typeof body==='string'){try{body=JSON.parse(body)}catch(_){body={}}}
  if(body.accessCode!=='2027')return res.status(403).json({error:'Access code is required.'});
  const apiKey=process.env.ELEVENLABS_API_KEY;
  try{
    // Use an explicit branch token even for the public agent. The agentId-only
    // browser flow uses default routing, which can reach a different version.
    const url=new URL('https://api.elevenlabs.io/v1/convai/conversation/token');
    url.searchParams.set('agent_id',AGENT_ID);
    const arabic=body.language==='ar';
    if(arabic) url.searchParams.set('version_id',KUWAITI_VERSION);
    else url.searchParams.set('branch_id',BRANCH_ID);
    const headers=apiKey?{'xi-api-key':apiKey}:{};
    const upstream=await fetch(url,{headers,signal:AbortSignal.timeout(12000)});
    if(!upstream.ok){
      console.error('ElevenLabs token request returned status',upstream.status);
      return res.status(502).json({error:'Unable to connect to Fahad at the moment.'});
    }
    const json=await upstream.json();
    if(typeof json.token!=='string' || !json.token) return res.status(502).json({error:'Could not initialize the conversation.'});
    return res.status(200).json({conversationToken:json.token,...(arabic?{versionId:KUWAITI_VERSION}:{})});
  }catch(e){
    console.error('ElevenLabs connection error',e?.message||e);
    return res.status(502).json({error:'Unable to reach the conversation service.'});
  }
};