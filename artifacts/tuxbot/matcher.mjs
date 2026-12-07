import {readFileSync} from "node:fs";
function classifyEvent(e) {
 const hits=[];
 if(e.type==="network"&&e.direction==="outbound"&&e.protocol==="tcp"&&((e.destination==="209.182.237.133"&&[1999,31337,2222,9999].includes(e.port))||(e.destination==="185.10.68.127"&&e.port===80)))hits.push("historical-infrastructure");
 if(e.type==="file"&&e.path==="/etc/systemd/system/sd-pam.service")hits.push("service-artifact");
 if(e.type==="file"&&["71dfbb171eca4ef9d02ff630b56e5283bbef7b375d4dbe9e8c9531bef312fa8d","511d3ffb4091cbcc94571d9fb3102e8cb424c6e187d01d53ff12078d54929bda","6aa4034dc7a2858094ff4dc59af07d6fe31119591e41599bcc0f3d0b516ee734"].includes((e.sha256||"").toLowerCase()))hits.push("known-file-hash");
 return hits;
}
const cases=JSON.parse(readFileSync(new URL("./fixtures.json",import.meta.url),"utf8"));const results=cases.map(x=>({id:x.id,pass:JSON.stringify(classifyEvent(x.event))===JSON.stringify(x.expected)}));if(results.some(x=>!x.pass))throw Error("Test failed");console.log(JSON.stringify(results,null,2));
