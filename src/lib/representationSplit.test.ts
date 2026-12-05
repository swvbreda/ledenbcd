import { describe, it, expect } from 'vitest';
import { summarizeRepresentation } from './representationSummary';
const base = { isLoading:false,isError:false,fromRegister:true,perGemeente:{Amsterdam:167},representedPerGemeente:{Amsterdam:92},totaalNL:553,totaalRepresented:185 };
describe('Amsterdam split',()=>{
  it('uses represented locations, including locations outside the national municipality list',()=>{
    expect(summarizeRepresentation(base)).toMatchObject({amsterdam:92,buitenAmsterdam:93,amsterdamPct:49.7,buitenAmsterdamPct:50.3});
  });
  it('handles zero representation without invalid percentages',()=>{
    expect(summarizeRepresentation({...base,representedPerGemeente:{},totaalRepresented:0})).toMatchObject({amsterdam:0,buitenAmsterdam:0,amsterdamPct:0,buitenAmsterdamPct:0});
  });
  it('does not present a split from unavailable fallback data',()=>{
    expect(summarizeRepresentation({...base,fromRegister:false})).toEqual({status:'error'});
    expect(summarizeRepresentation({...base,isLoading:true})).toEqual({status:'loading'});
  });
});
