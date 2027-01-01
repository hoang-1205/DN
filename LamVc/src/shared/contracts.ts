/** Contract v1. Units and provenance are required; no hardware ingestion in this round. */
export type Source = 'simulation' | 'manual' | 'measurement';
export type AreaId = 'binh-son' | 'long-phuoc' | 'loc-an' | 'long-an' | 'cam-duong';
export interface ComponentInput { id:string; kind:'wall'|'roof'|'window'|'door'|'gap'; material:string; areaM2:number; reductionDb:number; label?:string; materialId?:string; colorHex?:string }
export interface HomeInput { kind:'home'|'school'; outdoorDb:number; source:'simulation'|'manual'; components:ComponentInput[]; hasMetalRoof?:boolean; roomPurpose?:'bedroom'|'living_room'|'classroom'|'general' }
export interface TwinResult { reductionDb:number; estimatedIndoorDb:number; contributions:{componentId:string; energy:number; share:number}[]; source:'simulation' }
export interface UpgradeOption { id:string; componentId:string; label:string; costVnd:number; reductionDb:number; assumption:string }
export interface BudgetResult { selectedOptionIds:string[]; costVnd:number; remainingVnd:number; improvementDb:number; before:TwinResult; after:TwinResult; explanation:string[]; alternatives?:BudgetResult[] }
export interface SoundPair { outdoorDb:number; indoorDb:number; source:'simulation'|'manual'; observedAt?:string; method?:string }
export interface VerificationInput { before:SoundPair; after:SoundPair; expectedImprovementDb:number }
export interface VerificationResult { beforeDifferenceDb:number; afterDifferenceDb:number; improvementDb:number; deviationDb:number; source:'simulation'|'manual' }
export interface SolutionEngine { simulateHome(home:HomeInput):TwinResult; optimizeBudget(home:HomeInput,budget:number,options?:UpgradeOption[]):BudgetResult; compareVerification(before:SoundPair,after:SoundPair,expected:number):VerificationResult }
export interface SolutionState { schemaVersion:1; home:HomeInput; budgetVnd:number; options?:UpgradeOption[]; twin?:TwinResult; budget?:BudgetResult; verificationInput?:VerificationInput; verification?:VerificationResult }
export interface Measurement { stationId:string; observedAt:string; intervalSeconds:number; laeqDba:number; maxDba:number; source:Source; quality:'valid'|'rain'|'wind'|'missing'; method:string }
export interface VoiceInput { areaId:AreaId; occurredAt:string; annoyance:number; content:string; attachContext:boolean }
