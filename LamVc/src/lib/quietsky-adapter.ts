import type { HomeInput, SolutionEngine, TwinResult, BudgetResult, UpgradeOption } from '../shared/contracts';
import type { HomeModel, UpgradeOption as CoreUpgrade } from '../../../QuietSky-Truc/src/lib/quietsky/types';

type CoreTwin = ReturnType<typeof import('../../../QuietSky-Truc/src/lib/quietsky/acoustics').simulateHome>;
type CoreBudget = ReturnType<typeof import('../../../QuietSky-Truc/src/lib/quietsky/budget').optimizeBudget>;
type CoreVerify = ReturnType<typeof import('../../../QuietSky-Truc/src/lib/quietsky/verification').verifyImprovement>;

function model(home: HomeInput): HomeModel {
  return {
    buildingType: home.kind === 'school' ? 'school' : 'residential',
    outdoorNoiseDb: home.outdoorDb,
    dataSource: 'simulated',
    components: home.components.map(component => ({
      id: component.id,
      type: component.kind,
      label: component.material,
      areaSqm: component.areaM2,
      soundReductionDb: component.reductionDb,
    })),
  };
}

function twin(result: CoreTwin): TwinResult {
  return {
    reductionDb: result.compositeSoundReductionDb,
    estimatedIndoorDb: result.estimatedIndoorNoiseDb,
    contributions: result.componentBreakdown.map(component => ({
      componentId: component.componentId,
      energy: component.transmittedEnergy,
      share: component.energySharePercent / 100,
    })),
    source: 'simulation',
  };
}

function catalog(home: HomeInput, options: UpgradeOption[]): CoreUpgrade[] {
  return options.map(option => {
    const component = home.components.find(item => item.id === option.componentId);
    if (!component) throw new Error(`Unknown component: ${option.componentId}`);
    return {
      id: option.id,
      name: option.label,
      description: option.assumption,
      targetComponentType: component.kind,
      targetComponentId: component.id,
      conflictGroup: component.id,
      pricingMode: 'fixed',
      unitCostVnd: option.costVnd,
      estimatedCostVnd: option.costVnd,
      appliedAreaSqm: component.areaM2,
      beforeSoundReductionDb: component.reductionDb,
      afterSoundReductionDb: option.reductionDb,
      implementationDifficulty: 'medium',
      isAssumed: true,
      priceSourceNote: option.assumption,
      acousticSourceNote: option.assumption,
    };
  });
}

export function createQuietSkyEngine(core: {
  simulateHome: (home: HomeModel) => CoreTwin;
  optimizeBudget: (home: HomeModel, budget: number, options?: readonly CoreUpgrade[]) => CoreBudget;
  verifyImprovement: (input: Parameters<typeof import('../../../QuietSky-Truc/src/lib/quietsky/verification').verifyImprovement>[0]) => CoreVerify;
}): SolutionEngine {
  return {
    simulateHome(home) { return twin(core.simulateHome(model(home))); },
    optimizeBudget(home, budget, options) {
      const result = core.optimizeBudget(model(home), budget, catalog(home, options));
      const plan = (selected: CoreBudget['bestPlan']): BudgetResult => ({
        selectedOptionIds: selected.selectedUpgrades.map(item => item.id),
        costVnd: selected.totalCostVnd,
        remainingVnd: selected.remainingBudgetVnd,
        improvementDb: selected.improvementDb,
        before: twin(result.baselineTwin),
        after: twin(core.simulateHome(selected.simulatedAfterHome)),
        explanation: [selected.rationaleVi],
      });
      return { ...plan(result.bestPlan), alternatives: result.alternativePlans.map(plan) };
    },
    compareVerification(before, after, expected) {
      const result = core.verifyImprovement({
        outdoorBeforeDb: before.outdoorDb,
        indoorBeforeDb: before.indoorDb,
        outdoorAfterDb: after.outdoorDb,
        indoorAfterDb: after.indoorDb,
        predictedImprovementDb: expected,
        dataSource: 'simulated',
      });
      return {
        beforeDifferenceDb: result.attenuationBeforeDb,
        afterDifferenceDb: result.attenuationAfterDb,
        improvementDb: result.actualImprovementDb,
        deviationDb: result.absoluteErrorDb,
        source: before.source,
      };
    },
  };
}
