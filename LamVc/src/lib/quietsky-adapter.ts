import type {HomeInput, SolutionEngine, TwinResult, BudgetResult, UpgradeOption} from '../shared/contracts';
import {validateHome} from '../core/validation.mjs';

// Structural boundary owned by Hoang; accepts Truc's source exports without modifying them.
type ComponentType = HomeInput['components'][number]['kind'];
export interface CoreHome {
  buildingType: 'residential'|'school'; outdoorNoiseDb: number;
  components: {id:string; type:ComponentType; label:string; areaSqm:number; soundReductionDb:number; materialName?:string; materialId?:string; colorHex?:string}[];
  hasMetalRoof?:boolean; roomPurpose?:HomeInput['roomPurpose'];
  dataSource?:'simulated'|'experimental'|'official';
}
interface CoreTwin {
  compositeSoundReductionDb:number; estimatedIndoorNoiseDb:number;
  componentBreakdown:{componentId:string; transmittedEnergy:number; energySharePercent:number}[];
}
interface CoreUpgrade {
  id:string; name:string; description:string; targetComponentType:ComponentType;
  targetComponentId?:string; conflictGroup:string; pricingMode:'fixed'|'per_sqm';
  unitCostVnd:number; afterSoundReductionDb:number; implementationDifficulty:'easy'|'medium'|'hard';
  isAssumed:boolean; priceSourceNote:string; acousticSourceNote:string;
}
interface CorePlan {
  selectedUpgrades:{id:string}[]; totalCostVnd:number; remainingBudgetVnd:number;
  improvementDb:number; simulatedAfterHome:CoreHome; rationaleVi:string;
}
export interface QuietSkyCore {
  simulateHome(home:CoreHome):CoreTwin;
  optimizeBudget(home:CoreHome,budget:number,options?:readonly CoreUpgrade[]):{
    baselineTwin:CoreTwin; bestPlan:CorePlan; alternativePlans:CorePlan[]; disclaimerVi:string;
  };
  verifyImprovement(input:{outdoorBeforeDb:number; indoorBeforeDb:number; outdoorAfterDb:number; indoorAfterDb:number; predictedImprovementDb:number; dataSource:'simulated'; measurementNote?:string; measuredAtBefore?:string; measuredAtAfter?:string}):{
    attenuationBeforeDb:number; attenuationAfterDb:number; actualImprovementDb:number; absoluteErrorDb:number;
  };
}

export function toCoreHome(input:HomeInput):CoreHome {
  const home = validateHome(input) as HomeInput;
  return {
    buildingType:home.kind==='home'?'residential':'school', outdoorNoiseDb:home.outdoorDb,
    // These outputs remain model predictions even when the user enters the inputs manually.
    dataSource:'simulated', hasMetalRoof:home.hasMetalRoof, roomPurpose:home.roomPurpose,
    components:home.components.map(c=>({id:c.id,type:c.kind,label:c.label??c.material,
      areaSqm:c.areaM2,soundReductionDb:c.reductionDb,materialName:c.material,
      materialId:c.materialId,colorHex:c.colorHex}))
  };
}

/** Convert a simulated core model before POST /api/homes; never relabel measured data. */
export function fromCoreHome(home:CoreHome):HomeInput {
  if(home.dataSource!==undefined && home.dataSource!=='simulated')throw new Error('API hồ sơ v1 chỉ nhận mô hình mô phỏng hoặc dữ liệu nhập tay.');
  if(!['residential','school'].includes(home.buildingType))throw new Error('Loại công trình không hợp lệ.');
  return validateHome({kind:home.buildingType==='residential'?'home':'school',source:'simulation',
    outdoorDb:home.outdoorNoiseDb,hasMetalRoof:home.hasMetalRoof,roomPurpose:home.roomPurpose,
    components:home.components.map(c=>({id:c.id,kind:c.type,material:c.materialName??c.label,
      label:c.label,materialId:c.materialId,colorHex:c.colorHex,areaM2:c.areaSqm,reductionDb:c.soundReductionDb}))}) as HomeInput;
}

function twinResult(result:CoreTwin):TwinResult {
  return {reductionDb:result.compositeSoundReductionDb,estimatedIndoorDb:result.estimatedIndoorNoiseDb,
    contributions:result.componentBreakdown.map(c=>({componentId:c.componentId,energy:c.transmittedEnergy,share:c.energySharePercent/100})),source:'simulation'};
}

function coreOptions(home:HomeInput,options:UpgradeOption[]):CoreUpgrade[] {
  const ids=new Set<string>();
  return options.map(option=>{
    const component=home.components.find(c=>c.id===option.componentId);
    if(!component || !option.id?.trim() || ids.has(option.id))throw new Error('Giải pháp có mã trùng hoặc không khớp bộ phận.');
    if(!Number.isFinite(option.costVnd)||option.costVnd<0||!Number.isFinite(option.reductionDb)||option.reductionDb<0)throw new Error('Chi phí hoặc chỉ số cản âm không hợp lệ.');
    ids.add(option.id);
    return {id:option.id,name:option.label,description:option.assumption,
      targetComponentType:component.kind,targetComponentId:component.id,conflictGroup:component.id,
      pricingMode:'fixed',unitCostVnd:option.costVnd,afterSoundReductionDb:option.reductionDb,
      implementationDifficulty:'medium',isAssumed:true,priceSourceNote:option.assumption,acousticSourceNote:option.assumption};
  });
}

export function createQuietSkyEngine(core:QuietSkyCore):SolutionEngine {
  return {
    simulateHome:home=>twinResult(core.simulateHome(toCoreHome(home))),
    optimizeBudget(home,budget,options) {
      const normalized=validateHome(home) as HomeInput;
      const result=core.optimizeBudget(toCoreHome(normalized),budget,options===undefined?undefined:coreOptions(normalized,options));
      const mapPlan=(plan:CorePlan):BudgetResult=>({
        selectedOptionIds:plan.selectedUpgrades.map(o=>o.id),costVnd:plan.totalCostVnd,
        remainingVnd:plan.remainingBudgetVnd,improvementDb:plan.improvementDb,
        before:twinResult(result.baselineTwin),after:twinResult(core.simulateHome(plan.simulatedAfterHome)),
        explanation:[plan.rationaleVi,result.disclaimerVi]
      });
      return {...mapPlan(result.bestPlan),alternatives:result.alternativePlans.map(mapPlan)};
    },
    compareVerification(before,after,expected) {
      if(!['manual','simulation'].includes(before.source)||before.source!==after.source)throw new Error('Hai lần đối chiếu phải cùng nguồn mô phỏng hoặc nhập tay.');
      // Core has no manual provenance. Use its calculation only, returning the original
      // source below; never promote manual entries to experimental/official measurements.
      const result=core.verifyImprovement({outdoorBeforeDb:before.outdoorDb,indoorBeforeDb:before.indoorDb,
        outdoorAfterDb:after.outdoorDb,indoorAfterDb:after.indoorDb,predictedImprovementDb:expected,
        dataSource:'simulated',measuredAtBefore:before.observedAt,measuredAtAfter:after.observedAt,
        measurementNote:before.source==='manual'?'Nhập tay, chưa xác minh phép đo.':undefined});
      return {beforeDifferenceDb:result.attenuationBeforeDb,afterDifferenceDb:result.attenuationAfterDb,
        improvementDb:result.actualImprovementDb,deviationDb:result.absoluteErrorDb,source:before.source};
    }
  };
}
