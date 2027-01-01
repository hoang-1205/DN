import {test} from 'node:test';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {createQuietSkyEngine,toCoreHome,fromCoreHome,type QuietSkyCore} from '../src/lib/quietsky-adapter';
import {runSolution,verifySolution} from '../src/lib/solution-flow';
import type {HomeInput,SoundPair,SolutionState} from '../src/shared/contracts';
import {validateHome} from '../src/core/validation.mjs';
import {handleApi} from '../src/core/api.mjs';

const home:HomeInput={kind:'school',source:'simulation',outdoorDb:75,hasMetalRoof:true,roomPurpose:'classroom',components:[
  {id:'wall',kind:'wall',material:'Tường',label:'Tường lớp',areaM2:10,reductionDb:45},
  {id:'door',kind:'door',material:'Cửa',label:'Cửa lớp',materialId:'door-demo',colorHex:'#A16207',areaM2:2,reductionDb:15}
]};
test('core conversion preserves door, materials and recommendation context',()=>{
  const native=toCoreHome(home);
  assert.equal(native.buildingType,'school');
  assert.equal(native.components[1].type,'door');
  assert.deepEqual(fromCoreHome(native),home);
  assert.equal(toCoreHome({...home,source:'manual'}).dataSource,'simulated');
  assert.throws(()=>fromCoreHome({...native,dataSource:'experimental'}));
  for(const invalid of [{hasMetalRoof:'true'},{roomPurpose:'invalid'},{components:[{...home.components[1],colorHex:'red'}]}]){
    assert.throws(()=>validateHome({...home,...invalid}));
  }
});
test('verification preserves manual provenance and rejects mixed sources',()=>{
  const core={verifyImprovement(input:{dataSource:string}){
    assert.equal(input.dataSource,'simulated');
    return {attenuationBeforeDb:10,attenuationAfterDb:15,actualImprovementDb:5,absoluteErrorDb:1};
  }} as QuietSkyCore;
  const engine=createQuietSkyEngine(core);
  const before:SoundPair={outdoorDb:75,indoorDb:65,source:'manual'};
  const after:SoundPair={outdoorDb:75,indoorDb:60,source:'manual'};
  assert.equal(engine.compareVerification(before,after,6).source,'manual');
  assert.throws(()=>engine.compareVerification(before,{...after,source:'simulation'},6));
});
test('flow passes normalized home and clears old verification',()=>{
  let received:unknown;
  const twin={reductionDb:10,estimatedIndoorDb:65,contributions:[],source:'simulation' as const};
  const budget={selectedOptionIds:[],costVnd:0,remainingVnd:0,improvementDb:0,before:twin,after:twin,explanation:[]};
  const engine={simulateHome(value:HomeInput){received=value;return twin;},optimizeBudget(){return budget;},compareVerification(){throw Error('unused');}};
  const state:SolutionState={schemaVersion:1,home:{...home,components:home.components.map(c=>({...c,id:' '+c.id+' '}))},budgetVnd:0};
  const next=runSolution(engine,state);
  assert.deepEqual(next.home,home);
  assert.deepEqual(received,home);
  assert.equal(next.verification,undefined);
  assert.throws(()=>runSolution(engine,{...state,budgetVnd:NaN}));
});
test('home API persists converted door and context using authenticated owner',async()=>{
  let saved:Record<string,unknown>|undefined;
  const converted=fromCoreHome(toCoreHome(home));
  const response=await handleApi(new Request('http://localhost/api/homes',{
    method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer test-token'},
    body:JSON.stringify({name:'Lớp học',areaId:'loc-an',home:converted,user_id:'forged'})
  }),{env:{SUPABASE_URL:'https://example.supabase.co',SUPABASE_PUBLISHABLE_KEY:'test-key'},
    fetcher:async(url:string,options:RequestInit)=>{
      if(url.endsWith('/auth/v1/user'))return Response.json({id:'verified-owner'});
      saved=JSON.parse(String(options.body));return Response.json([saved],{status:201});
    }
  });
  assert.equal(response.status,201);
  assert.equal(saved!.user_id,'verified-owner');
  assert.deepEqual(saved!.home,home);
  assert.equal(saved!.schema_version,1);
});

test('actual Truc source: model → budget → verification and all demo homes',{
  skip:!process.env.QUIETSKY_CORE_DIR
},async()=>{
  const core=await import(pathToFileURL(resolve(process.env.QUIETSKY_CORE_DIR!,'src/lib/quietsky/index.ts')).href);
  const engine=createQuietSkyEngine(core as QuietSkyCore);
  const native=toCoreHome(home);
  const nativeTwin=core.simulateHome(native);
  const twin=engine.simulateHome(home);
  assert.equal(twin.reductionDb,nativeTwin.compositeSoundReductionDb);
  assert.equal(twin.estimatedIndoorDb,nativeTwin.estimatedIndoorNoiseDb);
  assert.equal(twin.contributions[0].share,nativeTwin.componentBreakdown[0].energySharePercent/100);
  const options=[{id:'new-door',componentId:'door',label:'Cửa mới',costVnd:100000,reductionDb:30,assumption:'Giả định'}];
  const state:SolutionState={schemaVersion:1,home,budgetVnd:200000,options};
  const snapshot=JSON.stringify(state);
  const next=runSolution(engine,state);
  assert.deepEqual(next.budget!.selectedOptionIds,['new-door']);
  assert.equal(next.budget!.costVnd,100000);
  assert.equal(next.budget!.remainingVnd,100000);
  assert.ok(next.budget!.improvementDb>0);
  assert.equal(JSON.stringify(state),snapshot);
  const verified=verifySolution(engine,next,{before:{outdoorDb:75,indoorDb:65,source:'simulation'},after:{outdoorDb:80,indoorDb:60,source:'simulation'},expectedImprovementDb:999});
  assert.equal(verified.verification!.improvementDb,10);
  assert.equal(verified.verificationInput!.expectedImprovementDb,next.budget!.improvementDb);
  assert.equal(runSolution(engine,verified).verification,undefined);
  assert.equal(runSolution(engine,verified).verificationInput,undefined);
  assert.deepEqual(engine.optimizeBudget(home,200000,[]).selectedOptionIds,[]);
  assert.deepEqual(engine.optimizeBudget(home,0).selectedOptionIds,[]);
  assert.throws(()=>engine.optimizeBudget(home,200000,[{...options[0],componentId:'missing'}]));
  assert.throws(()=>engine.optimizeBudget(home,200000,[options[0],options[0]]));
  assert.throws(()=>engine.optimizeBudget(home,200000,[{...options[0],costVnd:-1}]));
  const automatic=engine.optimizeBudget(home,5000000);
  const nativeBudget=core.optimizeBudget(native,5000000);
  assert.equal(automatic.improvementDb,nativeBudget.bestPlan.improvementDb);
  assert.equal(automatic.costVnd,nativeBudget.bestPlan.totalCostVnd);
  assert.equal(automatic.alternatives!.length,nativeBudget.alternativePlans.length);
  for(const fixture of Object.values(core.DEMO_HOME_SCENARIOS) as any[]){
    const stored=fromCoreHome(fixture);
    assert.equal(engine.simulateHome(stored).reductionDb,core.simulateHome(fixture).compositeSoundReductionDb);
  }
});
