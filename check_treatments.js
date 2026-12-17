// Read-only Amplify test; never connect to the production Supabase database.
const url=(process.env.AMPLIFY_BACKEND_URL||"").replace(/\/+$/,"");
const key=process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY;
if(url!=="https://nearbyiv-db-pilot.backend.amplify.app"||!key)throw Error("Expected isolated AWS backend configuration.");
fetch(url+"/rest/providers?select=treatments&limit=20",{headers:{apikey:key}})
  .then(r=>{if(!r.ok)throw Error("HTTP "+r.status);return r.json()}).then(console.log);
