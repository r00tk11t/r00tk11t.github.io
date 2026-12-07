// Read-only public-evidence analysis; no network or signing functions.
import {readFileSync} from "node:fs";
function analyzeEvidence(record) {
 const word = x => {if(!/^[0-9a-f]{1,64}$/i.test(x))throw Error("Invalid ABI word");return BigInt("0x"+x)};
 const weights=record.weightWords.map(x=>Number(word(x)));
 if(weights.length!==record.validatorCount||weights.some(x=>!Number.isSafeInteger(x)||x<=0))throw Error("Invalid weight vector");
 const total=weights.reduce((a,b)=>a+b,0), threshold=Math.floor(2*total/3)+1;
 const inds=record.reportedSignerIndices;
 if(new Set(inds).size!==inds.length||inds.some(i=>!Number.isInteger(i)||i<0||i>=weights.length))throw Error("Invalid signer attribution");
 const attributed=inds.reduce((n,i)=>n+weights[i],0);
 const create=record.createdFields,final=record.finalizedFields;
 const same=Object.keys(create).every(k=>k==="createdTime"||String(create[k]).toLowerCase()===String(final[k]).toLowerCase());
 const elapsed=(Date.parse(record.finalizedAt)-Date.parse(record.createdAt))/1000;
 if(!Number.isFinite(elapsed)||elapsed<0)throw Error("Invalid timestamp");
 const amount=word(create.amountHex);
 const transfer=word(record.transferAmountHex);
 const receiptsMatch=same&&amount===transfer&&create.destination.toLowerCase()===record.transferDestination.toLowerCase();
 const sorted=[...weights].sort((a,b)=>a-b), sum=(a)=>a.reduce((x,y)=>x+y,0);
 const count=record.signatureCount;
 if(!Number.isInteger(count)||count<1||count>weights.length||count!==inds.length)throw Error("Invalid signature count");
 return {total,threshold,attributed,margin:attributed-threshold,signatureCount:count,minimumPossibleWeight:sum(sorted.slice(0,count)),maximumPossibleWeight:sum(sorted.slice(-count)),receiptFieldsMatch:receiptsMatch,elapsedSeconds:elapsed,amountBaseUnits:amount.toString(),baselineAmountBaseUnits:word(record.baseline.amountHex).toString(),baselineSignatureCount:record.baseline.signatureCount,baselineEvent:record.baseline.event};
}
const fixture=JSON.parse(readFileSync(new URL("./evidence.json",import.meta.url),"utf8"));
const result=analyzeEvidence(fixture);
const assertions=[result.total===10000,result.threshold===6667,result.attributed===7142&&result.margin===475,result.minimumPossibleWeight===7142&&result.maximumPossibleWeight===7144,result.receiptFieldsMatch,result.elapsedSeconds===210,result.amountBaseUnits==="24150000000000",result.baselineSignatureCount===7&&result.baselineEvent==="FailedWithdrawal",!analyzeEvidence({...fixture,transferAmountHex:"1"}).receiptFieldsMatch];
let rejected=false;try{analyzeEvidence({...fixture,reportedSignerIndices:[0,0,3,4,6]})}catch(e){rejected=true} assertions.push(rejected);if(assertions.some(x=>!x))throw Error("Evidence check failed");console.log(JSON.stringify({result,testsPassed:assertions.length},null,2));
