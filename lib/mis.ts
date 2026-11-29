export type AnonymizedVisit={date:string;source:string;firstVisit:boolean;revenueRub:number};
export interface MedicalSystemAdapter {
 readonly provider:'future-ident'|'dental-for-windows';
 importAnonymizedVisits(csv:string):Promise<AnonymizedVisit[]>;
}