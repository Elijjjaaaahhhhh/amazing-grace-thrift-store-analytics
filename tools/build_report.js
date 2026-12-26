// Builds report/AmazingGrace_FY2025_Redesign.pbip from data/AmazingGrace_SQLServer.sql.
// Run: node tools/build_report.js   (close the report in Power BI Desktop first)
const fs=require('fs'),path=require('path'),zlib=require('zlib'),crypto=require('crypto');
const root=path.join(__dirname,'..'),T=require('./load.js')(path.join(root,'data/AmazingGrace_SQLServer.sql'));
const NAME='AmazingGrace_FY2025_Redesign',out=path.join(root,'report'),RP=path.join(out,NAME+'.Report'),SM=path.join(out,NAME+'.SemanticModel');
const put=(f,c)=>{fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,typeof c==='string'?c:JSON.stringify(c,null,2))};
const uid=s=>{const h=crypto.createHash('md5').update(s).digest('hex');return `${h.slice(0,8)}-${h.slice(8,12)}-${h.slice(12,16)}-${h.slice(16,20)}-${h.slice(20)}`};
for(const d of [RP,SM])if(fs.existsSync(d))for(const f of fs.readdirSync(d))if(f!=='.pbi')fs.rmSync(path.join(d,f),{recursive:true,force:true});

// ---------- model ----------
const cust=Object.fromEntries(T.DimCustomers.map(c=>[c.CustomerID,c])),staff=Object.fromEntries(T.DimEmployees.map(e=>[e.EmployeeID,e]));
const key=d=>+String(d).replace(/-/g,'');
const staffLabel={1:'Store manager',2:'Senior assistant',3:'Junior (left 31 May)',4:'Junior (joined 1 June)'};
const spend=id=>T.FactBells.filter(b=>b.SupplierID===id).reduce((a,b)=>a+b.TotalCost,0);
const rank=Object.fromEntries([...T.DimBellSuppliers].sort((a,b)=>spend(b.SupplierID)-spend(a.SupplierID)).map((s,i)=>[s.SupplierID,i+1]));
const tables={
 Date:{cols:{DateKey:'int64',Date:'dateTime',MonthNo:'int64',Month:'string>MonthNo',WeekdayNo:'int64',Weekday:'string>WeekdayNo'},
  rows:T.DimDate.map(d=>[d.DateKey,d.FullDate,d.Month,d.MonthName.slice(0,3),d.DayOfWeek,d.DayName])},
 Staff:{cols:{EmployeeID:'int64',Staff:'string>EmployeeID'},rows:T.DimEmployees.map(e=>[e.EmployeeID,staffLabel[e.EmployeeID]])},
 Suppliers:{cols:{SupplierID:'int64',SpendRank:'int64',Supplier:'string>SpendRank',Reliability:'int64'},rows:T.DimBellSuppliers.map(s=>[s.SupplierID,rank[s.SupplierID],s.SupplierName,s.ReliabilityScore])},
 Sales:{cols:{TransactionID:'int64',DateKey:'int64',EmployeeID:'int64',CustomerID:'int64',CustomerRecord:'string',CustomerGroup:'string',PaymentMethod:'string',PriceBeforeDiscount:'double',Discount:'double',AmountPaid:'double',StaffStatus:'string'},
  rows:T.FactSalesTransactions.map(s=>{const e=staff[s.EmployeeID];return[s.TransactionID,s.SaleDateKey,s.EmployeeID,s.CustomerID,s.CustomerID==null?'No customer record':'Has a customer record',s.CustomerID==null?'No record':cust[s.CustomerID].CustomerType==='Walk-in'?'Walk-in, on record':cust[s.CustomerID].CustomerType,s.PaymentMethod==='POS/Card'?'Card':s.PaymentMethod==='Bank Transfer'?'Bank transfer':s.PaymentMethod,s.SubtotalAmount,s.TotalDiscountAmount,s.TotalAmount,e.TerminationDate&&s.SaleDateKey>key(e.TerminationDate)?'After leaving':s.SaleDateKey<key(e.HireDate)?'Before joining':'While employed']})},
 Bales:{cols:{BaleID:'int64',DateKey:'int64',SupplierID:'int64',Cost:'double',Items:'int64',UnsellableItems:'int64'},rows:T.FactBells.map(b=>[b.BellID,b.PurchaseDateKey,b.SupplierID,b.TotalCost,b.TotalItems,b.UnsellableItems])},
 Expenses:{cols:{ExpenseID:'int64',DateKey:'int64',Category:'string',Amount:'double'},rows:T.FactExpenses.map(e=>[e.ExpenseID,e.ExpenseDateKey,e.ExpenseCategory.replace(/Bell/g,'Bale'),e.Amount])},
 Loans:{cols:{LoanID:'int64',Borrowed:'double',Remaining:'double'},rows:T.FactLoans.map(l=>[l.LoanID,l.PrincipalAmount,l.RemainingBalance])},
 Repayments:{cols:{RepaymentID:'int64',LoanID:'int64',DateKey:'int64',Paid:'double'},rows:T.FactLoanRepayments.map(r=>[r.RepaymentID,r.LoanID,r.RepaymentDateKey,r.ActualAmount])},
 Taxes:{cols:{TaxID:'int64',TaxType:'string',TaxDue:'double'},rows:T.FactTaxes.map(t=>[t.TaxID,{'Income Tax Estimate':'Income tax',PAYE:'PAYE'}[t.TaxType]||t.TaxType,t.TaxDue])},
 Losses:{cols:{LossID:'int64',Cause:'string',Value:'double'},rows:T.FactShrinkage.map(s=>[s.ShrinkageID,{'Damage-Pest':'Pest damage','Damage-Water':'Water damage','Damage-Mishandling':'Mishandling','Customer Theft':'Customer theft','Staff Theft Suspected':'Suspected staff theft','Missing-Unknown':'Went missing',Donated:'Donated'}[s.ShrinkageType],s.EstimatedValue])},
};
const N='"₦"#,##0',P='0.0%',C='#,##0',INK='#121212',ACC='#FF3B1F',GREY='#8A8A8A',SOFT='#BDBDBD';
const pick=(test,on=ACC,off=SOFT)=>`IF(${test}, "${on}", "${off}")`;
const measures={
 'Revenue':['SUM(Sales[AmountPaid])',N],'Sales count':['COUNTROWS(Sales)',C],
 'November revenue':['CALCULATE([Revenue], \'Date\'[MonthNo] = 11)',N],'November share':['DIVIDE([November revenue], [Revenue])',P],
 'Share with no customer record':['DIVIDE(CALCULATE([Revenue], Sales[CustomerRecord] = "No customer record"), CALCULATE([Revenue], ALL(Sales)))',P],
 'Revenue per open day':['DIVIDE([Revenue], DISTINCTCOUNT(Sales[DateKey]))',N],
 'Average paid':['DIVIDE([Revenue], [Sales count])',N],'Average before discount':['DIVIDE(SUM(Sales[PriceBeforeDiscount]), [Sales count])',N],
 'Discount rate':['DIVIDE(SUM(Sales[Discount]), SUM(Sales[PriceBeforeDiscount]))',P],
 'Share of revenue':['DIVIDE([Revenue], CALCULATE([Revenue], ALL(Sales)))',P],
 'Average with no record':['CALCULATE([Average paid], Sales[CustomerRecord] = "No customer record")',N],'Average with a record':['CALCULATE([Average paid], Sales[CustomerRecord] = "Has a customer record")',N],
 'Unsellable rate':['DIVIDE(SUM(Bales[UnsellableItems]), SUM(Bales[Items]))',P],'Bale spend':['SUM(Bales[Cost])',N],
 'Share of bale spend':['DIVIDE([Bale spend], CALCULATE([Bale spend], ALL(Suppliers)))',P],'Reliability score':['SUM(Suppliers[Reliability])','0'],
 'Spend with 3 out of 5 suppliers':['CALCULATE([Share of bale spend], Suppliers[Reliability] = 3)',P],
 'Spending':['SUM(Expenses[Amount])',N],'Sales minus spending':['[Revenue] - [Spending]','"₦"#,##0;-"₦"#,##0'],
 'December gap':['CALCULATE([Sales minus spending], \'Date\'[MonthNo] = 12)','"₦"#,##0;-"₦"#,##0'],
 'Loan repayments':['SUM(Repayments[Paid])',N],'December loan repayments':['CALCULATE([Loan repayments], \'Date\'[MonthNo] = 12)',N],
 'Still owed on loans':['SUM(Loans[Remaining])',N],'Tax due':['SUM(Taxes[TaxDue])',N],
 'Sales logged after leaving':['CALCULATE([Sales count], Sales[StaffStatus] = "After leaving")',C],'Value logged after leaving':['CALCULATE([Revenue], Sales[StaffStatus] = "After leaving")',N],
 'Sales logged to the leaver':['CALCULATE([Sales count], Staff[EmployeeID] = 3)',C],
 'Loss value':['SUM(Losses[Value])',N],
 'Colour month':[pick('SELECTEDVALUE(\'Date\'[MonthNo]) = 11'),0],'Colour weekday':[pick('SELECTEDVALUE(\'Date\'[Weekday]) = "Monday"'),0],
 'Colour record':[pick('SELECTEDVALUE(Sales[CustomerRecord]) = "No customer record"'),0],'Colour group':[pick('SELECTEDVALUE(Sales[CustomerGroup]) = "No record"'),0],
 'Colour supplier':[pick('SELECTEDVALUE(Suppliers[Reliability]) = 3'),0],'Colour cash':[pick('[Sales minus spending] < 0'),0],
 'Colour December':[pick('SELECTEDVALUE(\'Date\'[MonthNo]) = 12'),0],'Colour leaver':[pick('SELECTEDVALUE(\'Date\'[MonthNo]) >= 6'),0],
};
const q=n=>/[\s.=:']/.test(n)?`'${n.replace(/'/g,"''")}'`:n;
const M={string:'text',int64:'Int64.Type',double:'number',dateTime:'date'};
for(const[t,{cols,rows}]of Object.entries(tables)){
 const b=zlib.deflateRawSync(Buffer.from(JSON.stringify(rows)),{level:9}).toString('base64'),names=Object.keys(cols);
 let s=`table ${q(t)}\n\tlineageTag: ${uid(t)}\n`;
 for(const[c,d]of Object.entries(cols)){const[ty,sort]=d.split('>');s+=`\n\tcolumn ${q(c)}\n\t\tdataType: ${ty}\n${ty==='dateTime'?'\t\tformatString: d MMM yyyy\n':''}${/ID$|Key$|No$|Rank$/.test(c)?'\t\tisHidden\n':''}\t\tlineageTag: ${uid(t+c)}\n\t\tsummarizeBy: none\n\t\tsourceColumn: ${c}\n${sort?`\t\tsortByColumn: ${sort}\n`:''}`}
 s+=`\n\tpartition ${q(t)} = m\n\t\tmode: import\n\t\tsource =\n\t\t\t\tlet\n\t\t\t\t\tRows = Json.Document(Binary.Decompress(Binary.FromText("${b}", BinaryEncoding.Base64), Compression.Deflate)),\n\t\t\t\t\tRaw = Table.FromRows(Rows, {${names.map(n=>`"${n}"`).join(', ')}}),\n\t\t\t\t\tTyped = Table.TransformColumnTypes(Raw, {${names.map(n=>`{"${n}", type ${M[cols[n].split('>')[0]]}}`).join(', ').replace(/type Int64\.Type/g,'Int64.Type')}}, "en-US")\n\t\t\t\tin\n\t\t\t\t\tTyped\n`;
 put(path.join(SM,'definition/tables',t+'.tmdl'),s)}
let ms=`table 'Key figures'\n\tlineageTag: ${uid('Measures')}\n`;
for(const[n,[e,f]]of Object.entries(measures))ms+=`\n\tmeasure ${q(n)} = ${e}\n${f?`\t\tformatString: ${f}\n`:'\t\tisHidden\n'}\t\tlineageTag: ${uid('m'+n)}\n`;
ms+=`\n\tcolumn Blank\n\t\tdataType: string\n\t\tisHidden\n\t\tlineageTag: ${uid('Blank')}\n\t\tsummarizeBy: none\n\t\tsourceColumn: Blank\n\n\tpartition 'Key figures' = m\n\t\tmode: import\n\t\tsource = #table(type table [Blank = text], {})\n`;
put(path.join(SM,'definition/tables/Key figures.tmdl'),ms);
const rel=[['Sales','DateKey','Date'],['Sales','EmployeeID','Staff'],['Bales','DateKey','Date'],['Bales','SupplierID','Suppliers'],['Expenses','DateKey','Date'],['Repayments','DateKey','Date'],['Repayments','LoanID','Loans']];
put(path.join(SM,'definition/relationships.tmdl'),rel.map(([a,c,b])=>`relationship ${uid(a+b)}\n\tfromColumn: ${a}.${c}\n\ttoColumn: ${b}.${c}\n`).join('\n'));
put(path.join(SM,'definition/database.tmdl'),'database\n\tcompatibilityLevel: 1601\n');
put(path.join(SM,'definition/model.tmdl'),`model Model\n\tculture: en-US\n\tdefaultPowerBIDataSourceVersion: powerBI_V3\n\tsourceQueryCulture: en-GB\n\n\tannotation __PBI_TimeIntelligenceEnabled = 0\n\n${[...Object.keys(tables),'Key figures'].map(t=>'ref table '+q(t)).join('\n')}\n`);
put(path.join(SM,'definition.pbism'),{version:'4.2',settings:{}});
const plat=(type,id)=>({$schema:'https://developer.microsoft.com/json-schemas/fabric/gitIntegration/platformProperties/2.0.0/schema.json',metadata:{type,displayName:NAME},config:{version:'2.0',logicalId:uid(id)}});
put(path.join(SM,'.platform'),plat('SemanticModel','sm'));put(path.join(RP,'.platform'),plat('Report','rp'));

// ---------- report ----------
const S='https://developer.microsoft.com/json-schemas/fabric/item/report/';
const lit=v=>({expr:{Literal:{Value:typeof v==='string'?`'${v.replace(/'/g,"''")}'`:typeof v==='number'?v+'D':String(v)}}}),hex=c=>({solid:{color:lit(c)}}),o=(p,sel)=>[{properties:p,...(sel?{selector:sel}:{})}];
const col=(t,c)=>({field:{Column:{Expression:{SourceRef:{Entity:t}},Property:c}},queryRef:`${t}.${c}`,nativeQueryRef:c,active:true}),mea=m=>({field:{Measure:{Expression:{SourceRef:{Entity:'Key figures'}},Property:m}},queryRef:`Key figures.${m}`,nativeQueryRef:m});
const bare={title:o({show:lit(false)}),background:o({show:lit(false)}),border:o({show:lit(false)}),dropShadow:o({show:lit(false)}),visualHeader:o({show:lit(false)}),padding:o({top:lit(0),bottom:lit(0),left:lit(0),right:lit(0)})};
const text=(runs,alt)=>({visual:{visualType:'textbox',objects:{general:o({paragraphs:runs.map(([value,size,color,font])=>({textRuns:[{value,textStyle:{fontFamily:font||'Segoe UI',fontSize:size+'pt',color}}]}))})},visualContainerObjects:{...bare,general:o({altText:lit(alt||runs[0][0])})}}});
const rule=()=>({visual:{visualType:'shape',objects:{shape:o({tileShape:lit('rectangle')}),fill:[{properties:{show:lit(true)}},{properties:{fillColor:hex('#DCD9D2')},selector:{id:'default'}}],outline:o({show:lit(false)})},visualContainerObjects:bare}});
const cards=(list,accent)=>({visual:{visualType:'cardVisual',query:{queryState:{Data:{projections:list.map(([m,label])=>({...mea(m),displayName:label}))}}},objects:{
  layout:o({columnCount:lit(list.length).expr?{expr:{Literal:{Value:list.length+'L'}}}:0,cellPadding:{expr:{Literal:{Value:'0L'}}}}),outline:o({show:lit(false)},{id:'default'}),divider:o({show:lit(false)},{id:'default'}),fillCustom:o({show:lit(false)},{id:'default'}),padding:o({paddingUniform:{expr:{Literal:{Value:'0L'}}}},{id:'default'}),
  label:o({show:lit(true),fontFamily:lit('Segoe UI'),fontSize:lit(11),fontColor:hex('#3A3A3A'),position:lit('belowValue'),horizontalAlignment:lit('left')},{id:'default'}),
  value:[{properties:{fontFamily:lit('Georgia'),fontSize:lit(28),fontColor:hex(INK),horizontalAlignment:lit('left')},selector:{id:'default'}},...list.filter(([m])=>measures[m][1].startsWith('"₦"')).map(([m])=>({properties:{labelPrecision:{expr:{Literal:{Value:'1L'}}}},selector:{metadata:'Key figures.'+m}})),...(accent?[{properties:{fontColor:hex(ACC)},selector:{metadata:'Key figures.'+accent}}]:[])]},visualContainerObjects:bare}});
const chart=(type,title,[t,c],m,{colour,unit=0,dec=1,sort,axis=true,inner=30,labels=true,size=10}={})=>{const bar=type==='bar',cat=col(t,c);return{visual:{visualType:bar?'clusteredBarChart':'clusteredColumnChart',query:{queryState:{Category:{projections:[cat]},Y:{projections:[mea(m)]}},sortDefinition:{sort:[{field:sort==='value'?mea(m).field:cat.field,direction:sort==='value'?'Descending':'Ascending'}],isDefaultSort:false}},
 objects:{categoryAxis:o({show:lit(axis),showAxisTitle:lit(false),fontFamily:lit('Segoe UI'),fontSize:lit(10),labelColor:hex('#3A3A3A'),innerPadding:lit(inner),...(bar?{maxMarginFactor:{expr:{Literal:{Value:'45L'}}}}:{})}),valueAxis:o({show:lit(false),showAxisTitle:lit(false),gridlineShow:lit(false)}),legend:o({show:lit(false)}),
  labels:o({show:lit(labels),fontFamily:lit('Segoe UI'),fontSize:lit(size),color:hex(INK),labelPosition:lit('OutsideEnd'),labelDisplayUnits:lit(unit||1),labelPrecision:{expr:{Literal:{Value:dec+'L'}}}}),
  dataPoint:colour?o({fill:{solid:{color:{expr:mea(colour).field}}}},{data:[{dataViewWildcard:{matchingOption:1}}]}):o({fill:hex(SOFT)})},
 visualContainerObjects:{title:o({show:lit(true),text:lit(title),fontFamily:lit('Georgia'),fontSize:lit(13),fontColor:hex(INK),alignment:lit('left'),titleWrap:lit(true)}),background:o({show:lit(true),color:hex('#FFFFFF'),transparency:lit(0)}),border:o({show:lit(false)}),dropShadow:o({show:lit(false)}),visualHeader:o({show:lit(false)}),padding:o({top:lit(12),bottom:lit(10),left:lit(14),right:lit(14)}),general:o({altText:lit(title)})}}}};
const L=40,W=1200,G=20,CY=262,CH=404;
const page=(name,display,head,stand,kpis,accent,charts)=>({name,display,v:[
 ['kicker',L,18,W,24,text([['AMAZING GRACE · FY2025',9,'#C92A12']])],['headline',L,40,W,50,text([[head,24,INK,'Georgia']])],['standfirst',L,92,W,48,text([[stand,12,'#3A3A3A']])],['rule',L,146,W,1,rule()],
 ['figures',L,156,W,94,cards(kpis,accent)],...charts.map(([w,x,c],i)=>['chart'+(i+1),x,CY,w,CH,c]),['source',L,682,W,24,text([['Source: Amazing Grace sample dataset (fictional customers and staff). Amounts in naira.',9,'#5F5F5F']])]]});
const cols=(...f)=>{const tot=f.reduce((a,b)=>a+b),av=W-G*(f.length-1);let x=L;return f.map(k=>{const w=Math.round(av*k/tot),r=[w,x];x+=w+G;return r})};
const lay=(f,cs)=>cols(...f).map(([w,x],i)=>[w,x,cs[i]]);
const MIL=1e6,Mo=['Date','Month'],Su=['Suppliers','Supplier'];
const pages=[
 page('overview','Seasonality','November brought in a quarter of the year','Sales peak in September and November. Within the week, Mondays earn almost twice as much as any other day the shop opens.',
  [['Revenue','Revenue in FY2025'],['November revenue','Earned in November'],['November share','November share of the year'],['Share with no customer record','Revenue with no customer record']],'November share',
  lay([7,5],[chart('col','September and November stand out from every other month',Mo,'Revenue',{colour:'Colour month',unit:MIL}),chart('bar','Mondays bring in the most per open day',['Date','Weekday'],'Revenue per open day',{colour:'Colour weekday',unit:MIL,dec:2})])),
 page('customers','Customers','Shoppers without a customer record pay 9% more per visit','They pick out baskets worth about the same. The gap is mostly the loyalty discount they never receive.',
  [['Average with no record','Average paid, no customer record'],['Average with a record','Average paid, with a record'],['Share with no customer record','Revenue with no customer record']],'Average with no record',
  lay([4,4.6,3.6],[chart('col','Shoppers with a record get more than twice the discount',['Sales','CustomerRecord'],'Discount rate',{colour:'Colour record',inner:45}),chart('bar','The largest customer group is one the shop cannot name',['Sales','CustomerGroup'],'Share of revenue',{colour:'Colour group',sort:'value'}),chart('bar','Half the money arrives by bank transfer',['Sales','PaymentMethod'],'Share of revenue',{sort:'value'})])),
 page('suppliers','Suppliers','Every supplier sends about the same share of bad stock','Between 7% and 8% of each supplier’s items cannot be sold. What sets them apart is reliability: two score only 3 out of 5.',
  [['Unsellable rate','Items that could not be sold'],['Bale spend','Spent on bales in the year'],['Spend with 3 out of 5 suppliers','Bale spend with the two weakest suppliers']],'Spend with 3 out of 5 suppliers',
  lay([4,4,4],[chart('bar','Share of items that could not be sold',Su,'Unsellable rate',{colour:'Colour supplier'}),chart('bar','Reliability score, out of 5',Su,'Reliability score',{colour:'Colour supplier',dec:0}),chart('bar','Share of bale spend',Su,'Share of bale spend',{colour:'Colour supplier'})])),
 page('cash','Cash and loans','December was the only month that spent more than it sold','Loan repayments peaked just as sales fell away after November. Money borrowed is not counted as sales, and tax is shown separately.',
  [['December gap','December sales minus spending'],['December loan repayments','Loan repayments in December'],['Still owed on loans','Still owed on loans at year end']],'December gap',
  lay([5.4,4.2,2.8],[chart('col','Sales minus spending, by month',Mo,'Sales minus spending',{colour:'Colour cash',unit:MIL,size:8,inner:20}),chart('col','Loan repayments, by month',Mo,'Loan repayments',{colour:'Colour December',unit:MIL,size:8,inner:20}),chart('bar','Tax due for the year',['Taxes','TaxType'],'Tax due',{sort:'value',unit:MIL})])),
 page('staff','Staff and losses','One sale in seven is logged to someone who had already left','A junior assistant left on 31 May, but sales kept being recorded under that name until December. Staff figures cannot be trusted until it is fixed.',
  [['Sales logged after leaving','Sales logged after the leaving date'],['Value logged after leaving','Value of those sales'],['Loss value','Stock lost, damaged or given away']],'Sales logged after leaving',
  lay([5,3.6,3.8],[chart('col','Sales logged each month to the assistant who left in May',Mo,'Sales logged to the leaver',{colour:'Colour leaver',dec:0}),chart('bar','Average sale barely differs by staff member',['Staff','Staff'],'Average paid',{unit:1000}),chart('bar','Theft by customers is the largest single loss',['Losses','Cause'],'Loss value',{sort:'value',unit:1000,dec:0})])),
];
const theme=JSON.parse(fs.readFileSync(path.join(root,'theme/amazing-grace-2026.json'),'utf8')),TF='AmazingGrace2026Editorial.json';
put(path.join(RP,'StaticResources/RegisteredResources',TF),theme);
put(path.join(RP,'definition.pbir'),{$schema:S+'definitionProperties/2.0.0/schema.json',version:'4.0',datasetReference:{byPath:{path:`../${NAME}.SemanticModel`}}});
put(path.join(RP,'definition/version.json'),{$schema:S+'definition/versionMetadata/1.0.0/schema.json',version:'2.0.0'});
const base='CY26SU10',ver={visual:'2.4.0',report:'3.0.0',page:'2.0.0'};
put(path.join(RP,'definition/report.json'),{$schema:S+'definition/report/3.0.0/schema.json',themeCollection:{baseTheme:{name:base,reportVersionAtImport:ver,type:'SharedResources'},customTheme:{name:TF,reportVersionAtImport:ver,type:'RegisteredResources'}},resourcePackages:[{name:'SharedResources',type:'SharedResources',items:[{name:base,path:`BaseThemes/${base}.json`,type:'BaseTheme'}]},{name:'RegisteredResources',type:'RegisteredResources',items:[{name:TF,path:TF,type:'CustomTheme'}]}]});
put(path.join(RP,'definition/pages/pages.json'),{$schema:S+'definition/pagesMetadata/1.0.0/schema.json',pageOrder:pages.map(p=>p.name),activePageName:process.argv[2]||pages[0].name});
for(const p of pages){const d=path.join(RP,'definition/pages',p.name);
 put(path.join(d,'page.json'),{$schema:S+'definition/page/2.0.0/schema.json',name:p.name,displayName:p.display,displayOption:'FitToPage',height:720,width:1280,objects:{background:o({color:hex('#F3F1EC'),transparency:lit(0)}),outspace:o({color:hex('#F3F1EC'),transparency:lit(0)})}});
 p.v.forEach(([n,x,y,width,height,v],i)=>put(path.join(d,'visuals',p.name+'_'+n,'visual.json'),{$schema:S+'definition/visualContainer/2.4.0/schema.json',name:p.name+'_'+n,position:{x,y,z:i*1000,height,width,tabOrder:i*1000},...v}))}
put(path.join(out,NAME+'.pbip'),{$schema:'https://developer.microsoft.com/json-schemas/fabric/pbip/pbipProperties/1.0.0/schema.json',version:'1.0',artifacts:[{report:{path:NAME+'.Report'}}],settings:{enableAutoRecovery:true}});
console.log('built',pages.length,'pages,',Object.keys(measures).length,'measures');
