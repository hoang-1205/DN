import type {HomeInput,SolutionEngine,SolutionState,VerificationInput} from '@/shared/contracts';
import {validateHome} from '@/core/validation.mjs';
/** Wrap Truc's exports with createQuietSkyEngine before using this v1 flow. */
export function runSolution(engine:SolutionEngine,state:SolutionState):SolutionState {
  const home=validateHome(state.home) as HomeInput;
  if(!Number.isFinite(state.budgetVnd)||state.budgetVnd<0)throw new Error('Ngân sách không hợp lệ.');
  const twin=engine.simulateHome(home),budget=engine.optimizeBudget(home,state.budgetVnd,state.options);
  return {...state,home,twin,budget,verification:undefined,verificationInput:undefined};
}
export function verifySolution(engine:SolutionEngine,state:SolutionState,input:VerificationInput):SolutionState {
  if(!state.budget)throw new Error('Cần chạy QuietBudget trước.');
  const verificationInput={...input,expectedImprovementDb:state.budget.improvementDb};
  return {...state,verificationInput,verification:engine.compareVerification(input.before,input.after,state.budget.improvementDb)};
}
