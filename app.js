let DATA = {
  fronts:[{id:'302',density:64.63,production:18160.90},{id:'4001',density:53.44,production:23141.37},{id:'4002',density:64.66,production:34531.58},{id:'4003',density:58.19,production:16410.90},{id:'4007',density:63.29,production:30761.96},{id:'4009',density:69.91,production:39612.36}],
  harvesters:{'302':{'30085':37.14,'8158':3490.28,'8159':406.11,'8160':3577.24,'8169':5325.05,'8182':84.66,'8183':5240.41},'4001':{'60007':5429.38,'60008':8283.38,'6721':7444.51,'6722':45.68,'6989':17.10,'9828':1921.30},'4002':{'60007':6553.53,'6722':6879.47,'6988':9185.15,'6989':9034.05,'6990':2864.47,'9828':14.89},'4003':{'1082':7537.08,'6721':37.26,'9828':22.11,'9829':8814.44}},
  tractors:{'302':{'6674':1954.33,'6968':15.11,'8095':378.45,'8167':3031.58,'8168':3228.26,'8186':3464.97,'8187':3053.60,'8189':284.75,'8190':213.57,'9879':2419.76,'9882':116.47},'4001':{'600001':16.43,'60009':4240.72,'60013':7794.74,'60014':379,'6525':17.89,'6526':452.85,'6527':3408.40,'6528':1544.43,'6611':1517.25,'6615':2041.58,'6668':214.17,'6967':11.85,'6968':17.10,'6969':17.10,'70086':1467.82},'4002':{'60009':3461.75,'60010':305.14,'6617':993.03,'6668':19.10,'6669':12.99,'6966':6757.81,'6967':6716.32,'6968':4899.88,'6969':5818.03,'70083':13.49,'70085':14.99,'70086':5493.70,'9667':25.30},'4003':{'60013':37.26,'6526':272.01,'6611':28.46,'6615':12.42,'6616':3463.68,'6617':26.66,'6668':6306.76,'6670':6263.64}},
  truckTotals:{'Próprios':70551.14,'Terceiros':77605.51,'Floresta':13005.39},
  trucks:{'Próprios':{'6681':252.8,'6682':2390.50,'6697':1906.26,'6699':5412.75,'6700':6416.96,'6960':6880.77,'6961':2758.91,'6962':1104.70,'6963':7329.06,'6964':3607.16,'6965':4738.94,'6995':6792.60,'6996':6987.82,'6997':7132.08,'6999':6839.83},'Terceiros':{'390119':2664.95,'490948':4987.44,'491011':3565.88,'491012':4248.09,'491025':518.21,'491026':221.39,'491035':3012.19,'491036':5333.03,'491037':2996.49,'491046':5298.03,'491148':4858.57,'491160':4845.67,'491164':4774.86,'491165':5381.24,'491170':5208.85,'491175':937.87,'491177':659.01,'491183':3772.05,'491184':3809.66,'491213':5285.01,'49160':5227.02},'Floresta':{'8082':1870.58,'8123':1039.67,'8148':1751.31,'8161':2605.66,'8162':2681.13,'9831':2040.65,'9905':1016.39}},
  palha:{'Terceiros':{'302':37.6,'4001':46.82,'4002':33.9,'4003':85.39,'4007':26.86,'4009':35.97},'Próprios':{'302':48.72,'4001':24,'4002':17.3,'4003':24.59,'4007':22.16,'4009':29.31}},
  telemetry:{'4001':{days:30,records:99,motor:662.3833333333,motorRows:75,working:668.75,workingRows:88,equipment:4,dailyMean:7.5994318182,range:'01/10–31/10',sourceFile:'Frente 4003.xlsx'},'4002':{days:30,records:94,motor:630.5166666667,motorRows:62,working:634.2666666667,workingRows:77,equipment:4,dailyMean:8.2372294372,range:'01/10–31/10',sourceFile:'Frente 4002.xlsx'},'4003':{days:30,records:67,motor:474.5166666667,motorRows:50,working:478.85,workingRows:65,equipment:3,dailyMean:7.3669230769,range:'01/10–31/10',sourceFile:'Frente 4001.xlsx'}}
};
const REPORTS_KEY='axiagro.monthlyReports.v1';
const DEFAULT_MONTH='2026-10';
const defaultData=DATA;
const defaultTimes=window.AXIAGRO_TEMPOS;
const FIREBASE_CONFIG={apiKey:'AIzaSyDMNb_FcVJ3-OSqna_G-pSo52cPeeiTlgc',authDomain:'apresentacao-8e0f6.firebaseapp.com',projectId:'apresentacao-8e0f6',storageBucket:'apresentacao-8e0f6.firebasestorage.app',messagingSenderId:'24554837173',appId:'1:24554837173:web:bb1c9c987bdcc59b6a9afc',measurementId:'G-NRKTHY3QCV'};
let cloudDb=null;
let cloudAuth=null;
let unsubscribeCloud=null;
let isSavingToCloud=false;
let isReloadingFromCloud=false;
const CLOUD_RELOAD_SIG_KEY='axiagro.lastCloudReloadSig';
try{if(window.firebase){firebase.initializeApp(FIREBASE_CONFIG);cloudDb=firebase.firestore();cloudAuth=firebase.auth()}}catch(error){console.warn('Firebase indisponível',error)}
function readReports(){
  try{return JSON.parse(localStorage.getItem(REPORTS_KEY)||'{}')||{}}
  catch{return {}}
}
function canonicalizeValue(value){
  if(Array.isArray(value))return value.map(canonicalizeValue);
  if(value&&typeof value==='object'){
    const sorted={};
    for(const key of Object.keys(value).sort()){
      if(value[key]!==undefined)sorted[key]=canonicalizeValue(value[key]);
    }
    return sorted;
  }
  if(typeof value==='number'){
    if(!Number.isFinite(value))return null;
    return Object.is(value,-0)?0:value;
  }
  return value;
}
function reportsSignature(reports){
  return JSON.stringify(canonicalizeValue(reports));
}
function migrateReports(rawReports){
  let reports={};
  try{reports=JSON.parse(JSON.stringify(rawReports||{}))||{}}
  catch{reports={}}
  let changed=false;
  for(const report of Object.values(reports)){
    if(!report||typeof report!=='object')continue;
    for(const group of Object.values(report.times||{})){
      if(!group||typeof group!=='object')continue;
      const list=Array.isArray(group.equipment)?group.equipment:[];
      for(const item of list){
        if(!item||typeof item!=='object')continue;
        if(item.values&&Object.hasOwn(item.values,'Esteira Ligado')){
          if(!Object.hasOwn(item.values,'Hora Elevador'))item.values['Hora Elevador']=item.values['Esteira Ligado'];
          delete item.values['Esteira Ligado'];
          changed=true;
        }
        if(item.counts&&Object.hasOwn(item.counts,'Esteira Ligado')){
          if(!Object.hasOwn(item.counts,'Hora Elevador'))item.counts['Hora Elevador']=item.counts['Esteira Ligado'];
          delete item.counts['Esteira Ligado'];
          changed=true;
        }
        const originalId=String(item.equipment??'');
        const normalizedId=equipmentId(item.equipment);
        if(normalizedId&&normalizedId!==originalId){item.equipment=normalizedId;changed=true}
      }
      const filtered=list.filter(item=>item&&equipmentId(item.equipment));
      if(filtered.length!==list.length)changed=true;
      group.equipment=filtered;
      if(group.equipmentCount!==filtered.length){group.equipmentCount=filtered.length;changed=true}
    }
  }
  if(!reports[DEFAULT_MONTH]){
    reports[DEFAULT_MONTH]=JSON.parse(JSON.stringify({month:DEFAULT_MONTH,data:defaultData,times:defaultTimes}));
    changed=true;
  }
  return {reports,changed};
}
const initialMigration=migrateReports(readReports());
let savedReports=initialMigration.reports;
let savedReportsSig=reportsSignature(savedReports);
let reportsNeedCloudMigration=initialMigration.changed;
if(reportsNeedCloudMigration)saveReportsLocally();
const CLOUD_DOCUMENT=cloudDb?cloudDb.collection('axiagroDashboard').doc('monthlyReports'):null;
function setCloudStatus(message,state='ok',progress=100){
  const status=document.getElementById('cloud-status');if(!status)return;
  const value=Math.max(0,Math.min(100,Number(progress)||0));
  status.dataset.state=state;status.title=message;
  document.getElementById('cloud-status-text').textContent=message;
  document.getElementById('cloud-progress-bar').style.width=value+'%';
  document.getElementById('cloud-progress-value').textContent=value+'%';
}
function saveReportsLocally(){
  savedReportsSig=reportsSignature(savedReports);
  localStorage.setItem(REPORTS_KEY,JSON.stringify(savedReports));
}
function applyRemoteReports(remote,delayMs=0,statusMessage=''){
  const {reports:normalizedRemote}=migrateReports(remote);
  const remoteSig=reportsSignature(normalizedRemote);
  if(remoteSig===savedReportsSig)return false;
  savedReports=normalizedRemote;
  saveReportsLocally();
  if(statusMessage)setCloudStatus(statusMessage,'ok',100);
  try{
    if(sessionStorage.getItem(CLOUD_RELOAD_SIG_KEY)===remoteSig){
      console.warn('Atualização automática ignorada para evitar recarregamento contínuo.');
      return false;
    }
    sessionStorage.setItem(CLOUD_RELOAD_SIG_KEY,remoteSig);
  }catch{}
  isReloadingFromCloud=true;
  if(unsubscribeCloud){unsubscribeCloud();unsubscribeCloud=null}
  if(delayMs>0)setTimeout(()=>location.reload(),delayMs);
  else location.reload();
  return true;
}
async function ensureCloudLogin(){
  if(!cloudAuth)return;
  if(cloudAuth.currentUser)return;
  await cloudAuth.signInAnonymously();
}
async function saveReportsToCloud(){
  saveReportsLocally();
  if(!CLOUD_DOCUMENT){setCloudStatus('Dados salvos somente neste computador','warn',0);return false}
  isSavingToCloud=true;
  try{setCloudStatus('Conectando ao banco…','sync',25);await ensureCloudLogin();setCloudStatus('Enviando dados…','sync',70);await CLOUD_DOCUMENT.set({reports:savedReports,updatedAt:firebase.firestore.FieldValue.serverTimestamp()});reportsNeedCloudMigration=false;try{sessionStorage.removeItem(CLOUD_RELOAD_SIG_KEY)}catch{}setCloudStatus('Dados sincronizados','ok',100);return true}
  catch(error){console.error('Erro ao salvar Firebase',error);setCloudStatus('Falha ao sincronizar · cópia local preservada','warn',0);return false}
  finally{isSavingToCloud=false}
}
async function loadReportsFromCloud(){
  if(!CLOUD_DOCUMENT){setCloudStatus('Banco não disponível · cópia local','warn',0);return}
  try{
    setCloudStatus('Conectando ao banco…','sync',25);await ensureCloudLogin();setCloudStatus('Baixando dados…','sync',65);const snapshot=await CLOUD_DOCUMENT.get();
    if(!snapshot.exists||!snapshot.data().reports){await saveReportsToCloud();return}
    const remote=snapshot.data().reports;
    if(!remote||typeof remote!=='object'||Array.isArray(remote))throw Error('Dados remotos em formato inválido.');
    const {reports:normalizedRemote,changed:remoteNeededMigration}=migrateReports(remote);
    const remoteSig=reportsSignature(normalizedRemote);
    if(remoteSig!==savedReportsSig){
      applyRemoteReports(normalizedRemote,0);
      return;
    }
    try{sessionStorage.removeItem(CLOUD_RELOAD_SIG_KEY)}catch{}
    if(remoteNeededMigration){
      await saveReportsToCloud();
      return;
    }
    reportsNeedCloudMigration=false;
    setCloudStatus('Dados sincronizados','ok',100);
  }catch(error){console.error('Erro ao carregar Firebase',error);setCloudStatus(error?.code==='permission-denied'?'Firestore bloqueado · revise as regras':'Sem conexão com o banco · cópia local','warn',0)}
}
function subscribeToCloud(){
  if(!CLOUD_DOCUMENT||unsubscribeCloud||isReloadingFromCloud)return;
  unsubscribeCloud=CLOUD_DOCUMENT.onSnapshot(snapshot=>{
    if(isSavingToCloud||isReloadingFromCloud||snapshot.metadata?.hasPendingWrites)return;
    if(!snapshot.exists||!snapshot.data()?.reports)return;
    const remote=snapshot.data().reports;
    if(!remote||typeof remote!=='object'||Array.isArray(remote))return;
    applyRemoteReports(remote,700,'Dados atualizados por outro computador');
  },error=>{
    console.error('Erro de sincronização em tempo real',error);
    setCloudStatus(error?.code==='permission-denied'?'Firestore bloqueado · revise as regras':'Sincronização em tempo real indisponível','warn',0);
  });
}
const GENERAL_MONTH='__geral__';
function addNested(target,source){
  for(const [front,equipment] of Object.entries(source||{})){target[front]??={};for(const [id,value] of Object.entries(equipment||{}))target[front][id]=(target[front][id]||0)+Number(value||0)}
}
function consolidatedReport(reports){
  const data={fronts:[],harvesters:{},tractors:{},truckTotals:{'Próprios':0,'Terceiros':0,'Floresta':0},trucks:{'Próprios':{},'Terceiros':{},'Floresta':{}},palha:{'Terceiros':{},'Próprios':{}},telemetry:{}};
  const frontTotals=new Map(),times={};
  for(const report of Object.values(reports)){
    const source=report.data||{};
    for(const front of source.fronts||[]){const id=String(front.id),item=frontTotals.get(id)||{id,densityWeighted:0,production:0,densitySum:0,months:0};item.production+=Number(front.production||0);item.densityWeighted+=Number(front.density||0)*Number(front.production||0);item.densitySum+=Number(front.density||0);item.months++;frontTotals.set(id,item)}
    addNested(data.harvesters,source.harvesters);addNested(data.tractors,source.tractors);
    for(const category of Object.keys(data.truckTotals)){data.truckTotals[category]+=Number(source.truckTotals?.[category]||0);for(const [id,value] of Object.entries(source.trucks?.[category]||{}))data.trucks[category][id]=(data.trucks[category][id]||0)+Number(value||0)}
    for(const owner of Object.keys(data.palha))for(const [front,value] of Object.entries(source.palha?.[owner]||{}))data.palha[owner][front]=(data.palha[owner][front]||0)+Number(value||0);
    for(const [front,telemetry] of Object.entries(source.telemetry||{})){const item=data.telemetry[front]||{days:0,records:0,motor:0,motorRows:0,working:0,workingRows:0,equipment:0,sourceFile:'Consolidado de todos os meses',range:'Todos os meses'};for(const key of ['days','records','motor','motorRows','working','workingRows','equipment'])item[key]+=Number(telemetry[key]||0);data.telemetry[front]=item}
    for(const [front,group] of Object.entries(report.times||{})){const output=times[front]||{sourceFile:'Consolidado de todos os meses',days:0,equipmentCount:0,equipment:[]},byEquipment=new Map(output.equipment.map(item=>[item.equipment,item]));output.days+=Number(group.days||0);for(const item of group.equipment||[]){const target=byEquipment.get(item.equipment)||{equipment:item.equipment,rows:0,days:0,values:{},counts:{}};target.rows+=Number(item.rows||0);target.days+=Number(item.days||0);for(const [field,value] of Object.entries(item.values||{}))target.values[field]=(target.values[field]||0)+Number(value||0);for(const [field,value] of Object.entries(item.counts||{}))target.counts[field]=(target.counts[field]||0)+Number(value||0);byEquipment.set(item.equipment,target)}output.equipment=Array.from(byEquipment.values());output.equipmentCount=output.equipment.length;times[front]=output}
  }
  data.fronts=Array.from(frontTotals.values()).sort((a,b)=>a.id.localeCompare(b.id,undefined,{numeric:true})).map(item=>({id:item.id,production:item.production,density:item.production?item.densityWeighted/item.production:item.densitySum/item.months}));
  return {month:GENERAL_MONTH,data,times};
}
let currentMonth=localStorage.getItem('axiagro.selectedMonth')||DEFAULT_MONTH;
if(currentMonth!==GENERAL_MONTH&&!savedReports[currentMonth])currentMonth=DEFAULT_MONTH;
const activeReport=currentMonth===GENERAL_MONTH?consolidatedReport(savedReports):savedReports[currentMonth];
DATA=activeReport.data;
window.AXIAGRO_TEMPOS=activeReport.times||defaultTimes;
function monthDateParts(month){
  const [year,number]=month.split('-').map(Number);
  const names=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
  const short=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
  const lastDay=new Date(Date.UTC(year,number,0)).getUTCDate();
  return {year,number,lastDay,long:names[number-1]+' de '+year,capitalized:names[number-1][0].toUpperCase()+names[number-1].slice(1)+' '+year,range:'01 — '+String(lastDay).padStart(2,'0')+' de '+names[number-1]+' de '+year,shortRange:'01 '+short[number-1]+' — '+String(lastDay).padStart(2,'0')+' '+short[number-1],barCaption:'01 — '+String(lastDay).padStart(2,'0')+' '+short[number-1].toUpperCase()};
}
const activeMonthInfo=currentMonth===GENERAL_MONTH?{long:'consolidado de todos os meses',capitalized:'Geral consolidado',range:'Todos os meses cadastrados',shortRange:'Todos os meses',barCaption:'ACUMULADO DE TODOS OS MESES'}:monthDateParts(currentMonth);
const isGeneral=currentMonth===GENERAL_MONTH;
document.body.classList.toggle('general-mode',isGeneral);
document.title='Axiagro | Operação '+activeMonthInfo.capitalized;
document.getElementById('month-label').textContent=activeMonthInfo.capitalized;
document.getElementById('period-date').textContent=activeMonthInfo.shortRange;
document.getElementById('current-month-breadcrumb').textContent=activeMonthInfo.capitalized;
document.getElementById('period-title').textContent=isGeneral?'Geral consolidado da operação':activeMonthInfo.long[0].toUpperCase()+activeMonthInfo.long.slice(1)+' em operação';
document.getElementById('period-range').textContent=activeMonthInfo.range;
document.getElementById('production-period-caption').textContent=activeMonthInfo.barCaption;
document.getElementById('footer-period').textContent='Painel executivo · '+activeMonthInfo.capitalized;
document.getElementById('report-type-label').textContent=isGeneral?'VISÃO CONSOLIDADA':'RELATÓRIO MENSAL';
document.getElementById('kpi-production-label').textContent=isGeneral?'Produção acumulada':'Produção total';
document.getElementById('kpi-production-note').innerHTML=isGeneral?'<span class="mini-dot"></span>Acumulado de todos os meses cadastrados':'<span class="mini-dot"></span>Soma das 6 frentes informadas';
document.getElementById('kpi-density-label').textContent=isGeneral?'Densidade ponderada':'Densidade média';
document.getElementById('kpi-density-note').textContent=isGeneral?'Ponderada pelo volume produzido · t':'Média simples entre as frentes · t';
document.getElementById('kpi-trucks-label').textContent=isGeneral?'Transporte acumulado':'Transporte informado';
document.getElementById('kpi-trucks-note').textContent=isGeneral?'Soma de próprios, terceiros e floresta':'Próprios, terceiros e floresta · t';
const monthSelect=document.getElementById('month-select');
function renderMonthOptions(){
  const keys=Object.keys(savedReports).sort();
  monthSelect.innerHTML='<option value="'+GENERAL_MONTH+'"'+(currentMonth===GENERAL_MONTH?' selected':'')+'>Geral consolidado · todos os meses</option>'+keys.map(month=>'<option value="'+month+'"'+(month===currentMonth?' selected':'')+'>'+monthDateParts(month).capitalized+'</option>').join('');
}
renderMonthOptions();
monthSelect.addEventListener('change',()=>{
  localStorage.setItem('axiagro.selectedMonth',monthSelect.value);
  location.reload();
});
function blankMonthTemplate(month){
  const frontIds=DATA.fronts.map(front=>String(front.id));
  const equipmentByFront=ids=>Object.fromEntries(ids.map(id=>[id,{}]));
  const truckCategories=Object.keys(DATA.truckTotals);
  const telemetryFronts=['4001','4002','4003'];
  return {
    month,
    fronts:frontIds.map(id=>({id,density:null,production:null})),
    harvesters:equipmentByFront(frontIds),
    tractors:equipmentByFront(frontIds),
    truckTotals:Object.fromEntries(truckCategories.map(category=>[category,null])),
    trucks:Object.fromEntries(truckCategories.map(category=>[category,{}])),
    palha:{Terceiros:Object.fromEntries(frontIds.map(id=>[id,null])),Próprios:Object.fromEntries(frontIds.map(id=>[id,null]))},
    telemetry:Object.fromEntries(telemetryFronts.map(id=>[id,{days:null,sourceFile:'',equipment:[]}]))
  };
}
function numberIsValid(value){return typeof value==='number'&&Number.isFinite(value)}
function normalizeMonthlyReport(input,month){
  if(!input||!Array.isArray(input.fronts)||!input.fronts.length)throw Error('Preencha a lista de frentes.');
  const fronts=input.fronts.map(front=>{
    if(front.id===undefined||!numberIsValid(front.density)||!numberIsValid(front.production))throw Error('Cada frente precisa de identificador, densidade e produção numéricos.');
    return {id:String(front.id),density:front.density,production:front.production};
  });
  for(const key of ['harvesters','tractors','trucks','truckTotals','palha']){
    if(!input[key]||typeof input[key]!=='object')throw Error('Está faltando a seção "'+key+'" no modelo.');
  }
  for(const category of ['Próprios','Terceiros','Floresta']){
    if(!numberIsValid(input.truckTotals[category]))throw Error('Informe o total geral de caminhões para '+category+'.');
    if(!input.trucks[category]||typeof input.trucks[category]!=='object')throw Error('Está faltando a lista de caminhões de '+category+'.');
  }
  for(const key of ['Terceiros','Próprios']){
    if(!input.palha[key]||typeof input.palha[key]!=='object')throw Error('Está faltando a palhada de '+key+'.');
  }
  for(const front of fronts){
    for(const category of ['Terceiros','Próprios']){
      const value=input.palha[category][front.id];
      if(!numberIsValid(value))throw Error('Informe o tempo de palhada de '+category+' na frente '+front.id+'.');
    }
  }
  for(const [fleet,frontMap] of [['colhedoras',input.harvesters],['trações',input.tractors],['caminhões',input.trucks]]){
    for(const [group,vehicles] of Object.entries(frontMap)){
      if(!vehicles||typeof vehicles!=='object')throw Error('A lista de '+fleet+' em '+group+' precisa ser um objeto de equipamentos.');
      for(const [equipment,value] of Object.entries(vehicles)){
        if(!numberIsValid(value))throw Error('O valor do equipamento '+equipment+' em '+group+' precisa ser numérico.');
      }
    }
  }
  const timeFieldsMap={
    motorLigado:'Motor Ligado',motorDesligado:'Motor Desligado',trabalhando:'Trabalhando',
    parada:'Parada',auxProdutiva:'Aux. Produtiva',manobra:'Manobra',motorOcioso:'Motor Ocioso',
    esteiraLigado:'Hora Elevador',horaElevador:'Hora Elevador',tempoPatio:'Tempo Pátio'
  };
  const times={};
  const telemetry={};
  for(const [frontId,group] of Object.entries(input.telemetry||{})){
    if(!Array.isArray(group.equipment||[]))throw Error('A telemetria da frente '+frontId+' precisa ter uma lista de equipamentos.');
    const items=(group.equipment||[]).map(item=>{
      if(item.equipment===undefined||item.equipment===null||item.equipment==='')throw Error('Cada registro de tempo precisa de um identificador de equipamento.');
      const values={},counts={};
      for(const [jsonKey,label] of Object.entries(timeFieldsMap)){
        const value=item[jsonKey];
        if(value!==null&&value!==undefined&&value!==''){
          if(!numberIsValid(value))throw Error('O tempo "'+jsonKey+'" do equipamento '+item.equipment+' precisa ser numérico.');
          values[label]=value;counts[label]=1;
        }
      }
      return {equipment:String(item.equipment),rows:Number(item.days||0),days:Number(item.days||0),values,counts};
    });
    times[String(frontId)]={sourceFile:group.sourceFile||'Informado manualmente',days:Number(group.days||0),equipmentCount:items.length,equipment:items};
    const totalFor=label=>items.reduce((sum,item)=>sum+(numberIsValid(item.values[label])?item.values[label]:0),0);
    telemetry[String(frontId)]={days:Number(group.days||0),records:items.reduce((sum,item)=>sum+item.rows,0),motor:totalFor('Motor Ligado'),motorRows:items.reduce((sum,item)=>sum+(item.counts['Motor Ligado']||0),0),working:totalFor('Trabalhando'),workingRows:items.reduce((sum,item)=>sum+(item.counts['Trabalhando']||0),0),equipment:items.length,sourceFile:group.sourceFile||'Informado manualmente',range:'01/'+month.slice(5)+'–'+monthDateParts(month).lastDay+'/'+month.slice(0,4)};
  }
  return {month,data:{fronts,harvesters:input.harvesters,tractors:input.tractors,truckTotals:input.truckTotals,trucks:input.trucks,palha:input.palha,telemetry},times};
}
let pendingExcelTelemetry={};
function cleanLabel(value){return String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()}
function brNumber(value){
  if(typeof value==='number')return Number.isFinite(value)?value:null;
  const text=String(value??'').trim().replace(/\s/g,'').replace(/t$/i,'');
  if(!text)return null;
  const normalized=text.includes(',')?text.replace(/\./g,'').replace(',','.'):text;
  const number=Number(normalized);return Number.isFinite(number)?number:null;
}
function reportFromPastedText(text,month){
  const input={month,fronts:[],harvesters:{},tractors:{},truckTotals:{'Próprios':0,'Terceiros':0,'Floresta':0},trucks:{'Próprios':{},'Terceiros':{},'Floresta':{}},palha:{'Terceiros':{},'Próprios':{}},telemetry:{}};
  const frontMap=new Map();let section='',front='',category='';
  const ensureFront=id=>{id=String(id);if(!frontMap.has(id)){const row={id,density:0,production:0};frontMap.set(id,row);input.fronts.push(row)}return frontMap.get(id)};
  for(const rawLine of text.replace(/\r/g,'').split('\n')){
    const line=rawLine.trim();if(!line)continue;const label=cleanLabel(line);
    if(section==='palha'&&(label==='terceiros'||label==='proprios')){category=label==='terceiros'?'Terceiros':'Próprios';continue}
    const heading=line.length>18||/densidade|producao|producao|caminhoes|palha|colhedora|trac|individual/.test(label);
    if(heading){
      const match=line.match(/\(?\s*f?(\d{3,4})\s*\)?/i);front=match?match[1]:front;
      if(label.includes('producao por equipamento')&&label.includes('colhedora')){section='harvesters';if(front)input.harvesters[front]??={};continue}
      if(label.includes('producao por equipamento')&&(label.includes('trac')||label.includes('tracao'))){section='tractors';if(front)input.tractors[front]??={};continue}
      if(label.includes('producao individual')){section='trucks';category=label.includes('terceir')?'Terceiros':label.includes('floresta')?'Floresta':'Próprios';continue}
      if(label.includes('caminhoes geral')){section='truckTotals';continue}
      if(label.includes('densidade')){section='density';continue}
      if(label.includes('producao geral')){section='production';continue}
      if(label.includes('palha')){section='palha';continue}
    }
    const pair=line.match(/^\s*(?:f\s*)?([\d]{3,6}|pr[oó]prios|terceiros|floresta)\s*[-–:]\s*([\d.]+(?:,\d+)?)\s*(?:t|h)?\s*(?:\([^)]*\))?\s*$/i);
    if(!pair)continue;const id=pair[1],value=brNumber(pair[2]);if(value===null)continue;
    if(section==='density'){ensureFront(id).density=value}
    else if(section==='production'){ensureFront(id).production=value}
    else if(section==='harvesters'&&front){input.harvesters[front]??={};input.harvesters[front][id]=value}
    else if(section==='tractors'&&front){input.tractors[front]??={};input.tractors[front][id]=value}
    else if(section==='truckTotals'){const name=cleanLabel(id);input.truckTotals[name.includes('terceir')?'Terceiros':name.includes('floresta')?'Floresta':'Próprios']=value}
    else if(section==='trucks'){input.trucks[category][id]=value}
    else if(section==='palha'&&category){ensureFront(id);input.palha[category][id]=value}
  }
  if(!input.fronts.length)throw Error('Não localizei as frentes. Cole o texto completo, incluindo “Densidades Geral” e “Produção Geral”.');
  for(const row of input.fronts){
    input.harvesters[row.id]??={};input.tractors[row.id]??={};
    for(const owner of ['Terceiros','Próprios'])input.palha[owner][row.id]??=0;
  }
  for(const owner of ['Próprios','Terceiros','Floresta'])if(!input.truckTotals[owner])input.truckTotals[owner]=Object.values(input.trucks[owner]).reduce((sum,value)=>sum+value,0);
  return input;
}
function excelHours(value){
  // Nas exportações Axiagro os campos de operação já são horas decimais
  // (por exemplo, 10,95 significa 10,95 h), e não frações de dia do Excel.
  if(typeof value==='number')return Number.isFinite(value)?value:null;
  const time=String(value??'').trim().match(/^(\d+):(\d{2})(?::(\d{2}))?$/);if(time)return Number(time[1])+Number(time[2])/60+Number(time[3]||0)/3600;
  return brNumber(value);
}
function equipmentId(value){
  // Alguns arquivos Axiagro aplicam formato de data na coluna Equipamento.
  // Preserve o código numérico, mesmo quando o Excel/SheetJS o devolve como Date.
  if(value instanceof Date){
    const serial=Math.round((Date.UTC(value.getUTCFullYear(),value.getUTCMonth(),value.getUTCDate())-Date.UTC(1899,11,30))/86400000);
    return String(serial);
  }
  const text=String(value??'').trim();
  return /^\d{3,7}$/.test(text)?text:'';
}
function frontFromFileName(name){const match=String(name).match(/(?:frente|f)\s*[-_ ]?(\d{3,4})/i)||String(name).match(/\b(302|4001|4002|4003|4007|4009)\b/);return match?match[1]:null}
async function readExcelFiles(files){
  if(!window.XLSX)throw Error('Leitor de Excel não carregou. Verifique a conexão com a internet e tente novamente.');
  const result={};
  const aliases={
    'motor ligado':'motorLigado','motor desligado':'motorDesligado','trabalhando':'trabalhando','parada':'parada',
    'aux produtiva':'auxProdutiva','auxiliar produtiva':'auxProdutiva','manobra':'manobra','motor ocioso':'motorOcioso',
    'esteira ligado':'horaElevador','hora elevador':'horaElevador','tempo patio':'tempoPatio'
  };
  for(const file of files){
    const front=frontFromFileName(file.name);if(!front)throw Error('Não identifiquei a frente no arquivo '+file.name+'. Use o padrão “Frente 4001.xlsx”.');
    // cellDates:false evita que IDs como 6721 e 60007 sejam convertidos em datas.
    const workbook=window.XLSX.read(await file.arrayBuffer(),{type:'array',cellDates:false,raw:true});let rows=[];
    for(const sheet of workbook.SheetNames)rows.push(...window.XLSX.utils.sheet_to_json(workbook.Sheets[sheet],{header:1,defval:null,raw:true}));
    const headerIndex=rows.findIndex(row=>row.some(cell=>cleanLabel(cell).includes('equipamento')||cleanLabel(cell)==='frota'));
    if(headerIndex<0)throw Error('Não encontrei a coluna Equipamento/Frota em '+file.name+'.');
    const headers=rows[headerIndex].map(cleanLabel);const equipmentIndex=headers.findIndex(header=>header.includes('equipamento')||header==='frota');
    const dateIndex=headers.findIndex(header=>header==='data'||header.includes('data '));
    const fields=Object.entries(aliases).map(([name,key])=>[headers.findIndex(header=>header===name||header.includes(name)),key]).filter(([index])=>index>=0);
    if(!fields.length)throw Error('Não encontrei as colunas de tempos operacionais em '+file.name+'.');
    const aggregate=new Map(),days=new Set();
    for(const row of rows.slice(headerIndex+1)){
      const id=equipmentId(row[equipmentIndex]);if(!id)continue;
      const item=aggregate.get(id)||{equipment:id,days:0};let found=false;
      for(const [index,key] of fields){const value=excelHours(row[index]);if(value!==null){item[key]=(item[key]||0)+value;found=true}}
      if(found){aggregate.set(id,item);item.days++;if(dateIndex>=0&&row[dateIndex]!=null)days.add(String(row[dateIndex]))}
    }
    result[front]={days:days.size||Math.max(...Array.from(aggregate.values()).map(item=>item.days),0),sourceFile:file.name,equipment:Array.from(aggregate.values())};
  }
  return result;
}
function applyExcelTelemetry(input){return {...input,telemetry:{...(input.telemetry||{}),...pendingExcelTelemetry}}}
let editingMonth=null;
function openMonthDialog(monthToEdit=null){
  const dialog=document.getElementById('month-dialog');
  if(!dialog){alert('A tela de cadastro não foi carregada. Atualize a página e tente novamente.');return}
  editingMonth=monthToEdit;
  const referenceMonth=monthToEdit||(currentMonth===GENERAL_MONTH?Object.keys(savedReports).sort().at(-1):currentMonth);
  const [year,month]=referenceMonth.split('-').map(Number);
  const next=new Date(Date.UTC(year,month,1));
  const newMonth=monthToEdit||next.getUTCFullYear()+'-'+String(next.getUTCMonth()+1).padStart(2,'0');
  document.getElementById('new-month').value=newMonth;document.getElementById('new-month').disabled=Boolean(monthToEdit);
  document.getElementById('month-text').value='';document.getElementById('month-json').value=monthToEdit?JSON.stringify(reportToJsonShape(monthToEdit,savedReports[monthToEdit]),null,2):'';pendingExcelTelemetry={};
  document.getElementById('excel-files-list').textContent='Nenhuma planilha adicionada.';
  document.querySelector('.month-dialog h2').textContent=monthToEdit?'Editar '+monthDateParts(monthToEdit).capitalized:'Adicionar mês';
  document.querySelector('.json-help').open=Boolean(monthToEdit);
  document.getElementById('month-form-message').textContent=monthToEdit?'Edite o backup carregado, cole novos dados ou substitua as planilhas Excel e salve.':'';
  if(dialog.open){dialog.close()}
  if(typeof dialog.showModal==='function')dialog.showModal();
  else{dialog.setAttribute('open','');dialog.classList.add('dialog-fallback')}
}
function closeMonthDialog(){const dialog=document.getElementById('month-dialog');if(!dialog)return;if(typeof dialog.close==='function'&&dialog.open)dialog.close();else{dialog.removeAttribute('open');dialog.classList.remove('dialog-fallback')}}
document.getElementById('add-month-button').addEventListener('click',event=>{event.preventDefault();openMonthDialog()});
document.getElementById('edit-month-button').addEventListener('click',()=>{if(currentMonth===GENERAL_MONTH){alert('Selecione um mês individual para editar.');return}openMonthDialog(currentMonth)});
document.getElementById('delete-month-button').addEventListener('click',async()=>{
  if(currentMonth===GENERAL_MONTH){alert('Selecione um mês individual para excluir.');return}
  if(currentMonth===DEFAULT_MONTH){alert('O mês base de outubro não pode ser excluído. Você pode editá-lo.');return}
  if(!confirm('Excluir '+monthDateParts(currentMonth).capitalized+' do painel e do banco compartilhado?'))return;
  delete savedReports[currentMonth];await saveReportsToCloud();localStorage.setItem('axiagro.selectedMonth',GENERAL_MONTH);isReloadingFromCloud=true;location.reload();
});
function reportToJsonShape(month,report){
  const reverseFields={
    'Motor Ligado':'motorLigado','Motor Desligado':'motorDesligado','Trabalhando':'trabalhando',
    'Parada':'parada','Aux. Produtiva':'auxProdutiva','Manobra':'manobra',
    'Motor Ocioso':'motorOcioso',
    'Hora Elevador':'horaElevador','Tempo Pátio':'tempoPatio'
  };
  const telemetry=Object.fromEntries(Object.entries(report.times||{}).map(([front,group])=>[
    front,{
      days:group.days,
      sourceFile:group.sourceFile,
      equipment:group.equipment.map(item=>{
        const row={equipment:item.equipment,days:item.days};
        for(const [label,key] of Object.entries(reverseFields))
          if(Object.hasOwn(item.values,label))row[key]=item.values[label];
        return row;
      })
    }
  ]));
  return {month,fronts:report.data.fronts,harvesters:report.data.harvesters,tractors:report.data.tractors,
    truckTotals:report.data.truckTotals,trucks:report.data.trucks,palha:report.data.palha,telemetry};
}
document.getElementById('export-month-button').addEventListener('click',()=>{
  const report=activeReport;
  const blob=new Blob([JSON.stringify(reportToJsonShape(currentMonth,report),null,2)],{type:'application/json'});
  const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download=currentMonth===GENERAL_MONTH?'axiagro-geral-consolidado.json':'axiagro-'+currentMonth+'.json';link.click();URL.revokeObjectURL(link.href);
});
document.getElementById('close-month-dialog').addEventListener('click',closeMonthDialog);
document.getElementById('load-month-file').addEventListener('click',()=>document.getElementById('month-json-file').click());
document.getElementById('month-json-file').addEventListener('change',async event=>{
  const file=event.target.files[0];if(!file)return;
  document.getElementById('month-json').value=await file.text();
  document.getElementById('month-form-message').textContent='Arquivo carregado. Confira o mês e salve o relatório.';
});
document.getElementById('load-text-file').addEventListener('click',()=>document.getElementById('month-text-file').click());
document.getElementById('month-text-file').addEventListener('change',async event=>{
  const file=event.target.files[0];if(!file)return;
  const message=document.getElementById('month-form-message');
  try{
    let text='';
    if(/\.txt$/i.test(file.name))text=await file.text();
    else if(/\.docx$/i.test(file.name)){
      if(!window.mammoth)throw Error('Leitor de Word não carregou. Verifique a conexão com a internet e tente novamente.');
      text=(await window.mammoth.extractRawText({arrayBuffer:await file.arrayBuffer()})).value;
    }else throw Error('Use um arquivo Word .docx ou texto .txt.');
    if(!text.trim())throw Error('O arquivo não contém texto para importar.');
    document.getElementById('month-text').value=text;
    message.textContent=file.name+' carregado. Revise o texto e adicione as planilhas Excel antes de salvar.';
  }catch(error){message.textContent='Não foi possível ler o arquivo: '+error.message}
});
document.getElementById('load-excel-file').addEventListener('click',()=>document.getElementById('month-excel-file').click());
document.getElementById('month-excel-file').addEventListener('change',async event=>{
  const message=document.getElementById('month-form-message');
  try{pendingExcelTelemetry=await readExcelFiles(Array.from(event.target.files));
    const names=Object.entries(pendingExcelTelemetry).map(([front,group])=>'F'+front+' · '+group.equipment.length+' equipamentos · '+group.sourceFile);
    document.getElementById('excel-files-list').innerHTML=names.map(name=>'<span>✓ '+name+'</span>').join('');
    message.textContent=names.length+' planilha(s) lida(s). As horas serão somadas por equipamento e frente ao salvar.';
  }catch(error){pendingExcelTelemetry={};document.getElementById('excel-files-list').textContent='Não foi possível ler as planilhas.';message.textContent=error.message}
});
document.getElementById('download-month-template').addEventListener('click',()=>{
  const month=document.getElementById('new-month').value;
  if(!month){document.getElementById('month-form-message').textContent='Escolha o mês e o ano para montar o modelo.';return}
  const blob=new Blob([JSON.stringify(blankMonthTemplate(month),null,2)],{type:'application/json'});
  const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='modelo-axiagro-'+month+'.json';link.click();URL.revokeObjectURL(link.href);
});
document.getElementById('save-month-button').addEventListener('click',async()=>{
  const month=document.getElementById('new-month').value;
  const message=document.getElementById('month-form-message');
  if(!month){message.textContent='Escolha o mês e o ano.';return}
  try{
    const json=document.getElementById('month-json').value.trim();const pasted=document.getElementById('month-text').value.trim();
    if(!json&&!pasted)throw Error('Cole os dados do mês ou importe um backup JSON antes de salvar.');
    const input=pasted?reportFromPastedText(pasted,month):JSON.parse(json);
    const normalized=normalizeMonthlyReport(applyExcelTelemetry(input),month);
    if(savedReports[month]&&month!==editingMonth&&!confirm('Esse mês já existe. Deseja substituir os dados cadastrados?'))return;
    savedReports[month]=normalized;
    await saveReportsToCloud();
    localStorage.setItem('axiagro.selectedMonth',month);
    isReloadingFromCloud=true;
    location.reload();
  }catch(error){message.textContent='Não foi possível salvar: '+error.message}
});
const total=DATA.fronts.reduce((s,f)=>s+f.production,0);
const avg=DATA.fronts.reduce((s,f)=>s+f.density,0)/DATA.fronts.length;
const truckTotal=Object.values(DATA.truckTotals).reduce((a,b)=>a+b,0);
const motorTotal=Object.values(DATA.telemetry).reduce((s,t)=>s+t.motor,0);
const topProduction=DATA.fronts.reduce((a,b)=>a.production>b.production?a:b);
const topDensity=DATA.fronts.reduce((a,b)=>a.density>b.density?a:b);
const topTruck=Object.entries(DATA.truckTotals).reduce((a,b)=>a[1]>b[1]?a:b);
const sum=o=>Object.values(o).reduce((a,b)=>a+b,0);
const fmt=n=>new Intl.NumberFormat('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2}).format(n);
const fmt0=n=>new Intl.NumberFormat('pt-BR',{maximumFractionDigits:0}).format(n);
const pct=(n,d)=>d?(n/d*100).toLocaleString('pt-BR',{maximumFractionDigits:1})+'%':'0%';
const el=id=>document.getElementById(id);
const rankedFronts=[...DATA.fronts].sort((a,b)=>b.production-a.production).slice(0,3);
const telemetryEquipment=Object.values(window.AXIAGRO_TEMPOS||{}).reduce((count,group)=>count+(group.equipment||[]).length,0);
el('director-title').textContent=isGeneral?'Panorama consolidado para decisão':'Visão executiva da operação';
el('director-copy').textContent=isGeneral?'Leitura acumulada de todos os meses cadastrados, com produção, logística e uso de frota integrados.':'Acompanhamento integrado de volume, densidade, logística e disponibilidade operacional.';
el('director-period-tag').textContent=isGeneral?'Acumulado de meses':'Relatório mensal';
el('director-front-tag').textContent=DATA.fronts.length+' frentes monitoradas';
el('director-data-tag').textContent=telemetryEquipment+' equipamentos com telemetria';
el('director-highlight').textContent='F'+topProduction.id+' · '+fmt(topProduction.production)+' t';
el('director-highlight-copy').textContent='Liderança em produção · '+pct(topProduction.production,total)+' do volume '+(isGeneral?'acumulado':'do mês')+'.';
el('director-ranking').innerHTML=rankedFronts.map((front,index)=>'<div class="director-rank-row"><span class="director-rank-position">0'+(index+1)+'</span><div><b>F'+front.id+'</b><span><i style="width:'+(front.production/Math.max(...rankedFronts.map(item=>item.production))*100).toFixed(1)+'%"></i></span></div><strong>'+pct(front.production,total)+'</strong></div>').join('');
el('kpi-production').textContent=fmt(total)+' t';
const motorValueRows=Object.values(DATA.telemetry).reduce((sum,t)=>sum+(t.motorRows||0),0);
el('kpi-motor-hours').textContent=motorValueRows?fmt(motorTotal)+' h':'—';
el('kpi-motor-note').textContent=motorValueRows?'Parcial · '+Object.values(DATA.telemetry).filter(t=>t.motorRows||t.motor!==null).length+' frentes com registros':'Sem valores de horas motor';
el('executive-headline').textContent='F'+topProduction.id+' lidera produção e densidade; '+topTruck[0].toLowerCase()+' representam '+pct(topTruck[1],truckTotal)+' do transporte informado.';
el('insight-production').textContent='F'+topProduction.id+' · '+fmt(topProduction.production)+' t';
el('insight-density').textContent='F'+topDensity.id+' · '+fmt(topDensity.density)+' t';
el('insight-truck').textContent=topTruck[0]+' · '+pct(topTruck[1],truckTotal);
el('kpi-density').textContent=fmt(avg)+' t';
el('kpi-trucks').textContent=fmt(truckTotal)+' t';
if(isGeneral){
  const entries=Object.keys(savedReports).sort().map(month=>{
    const report=savedReports[month],production=(report.data.fronts||[]).reduce((sum,front)=>sum+Number(front.production||0),0),transport=Object.values(report.data.truckTotals||{}).reduce((sum,value)=>sum+Number(value||0),0),motor=Object.values(report.data.telemetry||{}).reduce((sum,item)=>sum+Number(item.motor||0),0);
    return {month,production,transport,motor};
  });
  const maxProduction=Math.max(...entries.map(item=>item.production),1);
  const equipmentCount=new Set(Object.values(activeReport.times||{}).flatMap(group=>(group.equipment||[]).map(item=>item.equipment))).size;
  el('general-overview').hidden=false;
  el('general-context-copy').textContent='O consolidado reúne '+entries.map(item=>monthDateParts(item.month).capitalized).join(', ')+'. Produção e transporte são somados; densidade é ponderada pelo volume de cada frente.';
  el('general-month-count').textContent=entries.length;
  el('general-front-count').textContent=DATA.fronts.length;
  el('general-equipment-count').textContent=equipmentCount;
  el('general-month-list').innerHTML=entries.map(item=>'<div class="general-month-row"><div class="general-month-title"><b>'+monthDateParts(item.month).capitalized+'</b><span>'+fmt(item.production)+' t</span></div><div class="general-month-track"><i style="width:'+(item.production/maxProduction*100).toFixed(2)+'%"></i></div><div class="general-month-meta"><span>Transporte '+fmt(item.transport)+' t</span><span>Motor '+fmt(item.motor)+' h</span><span>'+pct(item.production,total)+' da produção</span></div></div>').join('');
}
el('production-total-caption').textContent=fmt(total)+' t';
el('density-average').textContent=fmt(avg)+' t';
el('truck-total').textContent=fmt(truckTotal)+' t';
el('audit-production').textContent='A soma das seis frentes resulta em '+fmt(total)+' t.';
el('audit-telemetry').textContent=currentMonth===DEFAULT_MONTH?'Horas somadas das linhas disponíveis; os filtros internos das exportações 4001/4003 estão invertidos. A coluna “Esteira Ligado” foi tratada como hora elevador.':'Horas e campos agregados conforme os dados cadastrados para este mês.';
el('telemetry-warning-copy').textContent=currentMonth===DEFAULT_MONTH?'A atribuição segue o filtro interno da planilha: os arquivos Frente 4001 e Frente 4003 correspondem às frentes opostas. Células vazias não são somadas; valores mensais acima de 744 h por equipamento ficam destacados para validação. A coluna “Esteira Ligado” está apresentada como hora elevador.':'Valores agregados por equipamento e frente conforme o cadastro do mês. Campos vazios não são somados; valores acima de 744 h por equipamento são destacados. Hora elevador e pátio aparecem quando informados.';
el('production-period-caption').textContent=activeMonthInfo.barCaption;
el('source-manual-period').textContent=activeMonthInfo.shortRange;
const maxProd=Math.max(...DATA.fronts.map(f=>f.production));
el('production-chart').innerHTML=DATA.fronts.map(f=>'<button class="bar-row" data-front="'+f.id+'" title="Filtrar frente '+f.id+'"><span class="bar-label">F'+f.id+'</span><span class="bar-track"><span class="bar-fill" style="width:'+(f.production/maxProd*100).toFixed(2)+'%"></span></span><span class="bar-value">'+fmt0(f.production)+'<small> t</small></span></button>').join('');
const maxDensity=Math.max(...DATA.fronts.map(f=>f.density));
el('density-list').innerHTML=DATA.fronts.map(f=>'<div class="density-row"><span class="density-front">F'+f.id+'</span><span class="density-meter"><i style="width:'+(f.density/maxDensity*100).toFixed(1)+'%"></i></span><b>'+fmt(f.density)+' <small>t</small></b></div>').join('');
function renderFrontTable(query=''){
 const fronts=DATA.fronts.filter(f=>f.id.includes(query.replace(/^F/i,'').trim()));
 el('front-table').innerHTML=fronts.map(f=>'<tr><td><span class="front-id"><i></i>F'+f.id+'</span></td><td>'+fmt(f.density)+' <span class="muted">t</span></td><td class="strong-cell">'+fmt(f.production)+' <span class="muted">t</span></td><td><div class="share-cell"><span class="tiny-progress"><i style="width:'+(f.production/total*100).toFixed(1)+'%"></i></span><b>'+pct(f.production,total)+'</b></div></td><td>'+fmt(f.production/f.density)+' <span class="muted">t</span></td></tr>').join('')||'<tr><td colspan="5" class="empty-state">Nenhuma frente encontrada.</td></tr>';
 el('front-count').textContent=fronts.length+' de '+DATA.fronts.length+' frentes';
}
renderFrontTable();
el('front-search').addEventListener('input',e=>{renderFrontTable(e.target.value);el('clear-filter').hidden=!e.target.value});
el('clear-filter').addEventListener('click',()=>{el('front-search').value='';renderFrontTable();el('clear-filter').hidden=true});
document.querySelectorAll('.bar-row').forEach(b=>b.addEventListener('click',()=>{el('front-search').value=b.dataset.front;renderFrontTable(b.dataset.front);el('clear-filter').hidden=false;el('frentes').scrollIntoView({behavior:'smooth',block:'center'})}));
// Summarized production by equipment fleet and operational front.
const fleetRows=DATA.fronts.filter(f=>DATA.harvesters[f.id]&&DATA.tractors[f.id]).map(f=>({id:f.id,harvesters:sum(DATA.harvesters[f.id]),tractors:sum(DATA.tractors[f.id])}));
const maxFleet=Math.max(...fleetRows.flatMap(f=>[f.harvesters,f.tractors]));
el('fleet-front-chart').innerHTML=fleetRows.map(f=>'<div class="fleet-front-row"><div class="fleet-front-label">F'+f.id+'</div><div class="fleet-bars"><div class="fleet-series"><span class="fleet-bar-track"><i class="fleet-bar-harvester" style="width:'+(f.harvesters/maxFleet*100).toFixed(1)+'%"></i></span><b>'+fmt(f.harvesters)+' t</b></div><div class="fleet-series"><span class="fleet-bar-track"><i class="fleet-bar-tractor" style="width:'+(f.tractors/maxFleet*100).toFixed(1)+'%"></i></span><b>'+fmt(f.tractors)+' t</b></div></div></div>').join('');
el('fleet-records-caption').textContent=fleetRows.length+' frentes nas duas frotas';
const fleetColors={'Próprios':'#347b60','Terceiros':'#79a96e','Floresta':'#b8c987'};
el('truck-cards').innerHTML=Object.entries(DATA.truckTotals).map(([cat,value])=>'<article class="truck-card"><div class="truck-card-head"><span class="truck-color" style="background:'+fleetColors[cat]+'"></span>'+cat+'<span class="truck-count">'+Object.keys(DATA.trucks[cat]).length+' veículos listados</span></div><b>'+fmt(value)+' <small>t</small></b><div class="truck-card-bottom"><span>'+pct(value,truckTotal)+' do transporte informado</span><span class="match-tag">Total geral</span></div></article>').join('');
el('truck-chart').innerHTML=Object.entries(DATA.truckTotals).map(([cat,value])=>'<div class="truck-chart-row"><div class="truck-chart-label"><span class="truck-color" style="background:'+fleetColors[cat]+'"></span><b>'+cat+'</b><strong>'+fmt(value)+' t</strong><small>'+pct(value,truckTotal)+'</small></div><div class="truck-chart-track"><i style="width:'+(value/truckTotal*100).toFixed(2)+'%;background:'+fleetColors[cat]+'"></i></div></div>').join('');
// Operational-time summaries, grouped by the front named in each workbook filter.
const equipmentTimes=window.AXIAGRO_TEMPOS;
const timeFields=[
  ['Motor Ligado','Motor ligado'],
  ['Hora Elevador','Hora elevador'],
  ['Motor Desligado','Motor desligado'],
  ['Trabalhando','Trabalhando'],
  ['Parada','Parada'],
  ['Aux. Produtiva','Aux. produtiva'],
  ['Manobra','Manobra'],
  ['Motor Ocioso','Motor ocioso'],
  ['Tempo Pátio','Tempo pátio']
];
const timeFrontSelect=el('time-front');
function renderEquipmentTimes(){
  const selected=timeFrontSelect.value;
  const fronts=selected==='todas'?Object.keys(equipmentTimes):[selected];
  const records=fronts.flatMap(front=>equipmentTimes[front].equipment.map(eq=>({front,...eq})));
  const valueTotal=(rows,key)=>rows.reduce((n,row)=>n+(Number.isFinite(row.values[key])?row.values[key]:0),0);
  const motorTotalShown=valueTotal(records,'Motor Ligado');
  const workingTotalShown=valueTotal(records,'Trabalhando');
  const motorCount=records.reduce((n,row)=>n+(row.counts['Motor Ligado']||0),0);
  const workingCount=records.reduce((n,row)=>n+(row.counts['Trabalhando']||0),0);
  const numberOfEquipments=records.length;
  el('time-kpis').innerHTML='<div class="time-summary-card"><span>Equipamentos com registros</span><b>'+numberOfEquipments+'</b></div><div class="time-summary-card"><span>Motor ligado · soma disponível</span><b>'+(motorCount?fmt(motorTotalShown)+' h*':'—')+'</b></div><div class="time-summary-card"><span>Trabalhando · soma disponível</span><b>'+(workingCount?fmt(workingTotalShown)+' h*':'—')+'</b></div>';
  const chartMax=Math.max(1,...records.map(x=>x.values['Motor Ligado']||0));
  el('equipment-hours-chart').innerHTML=records.map(x=>'<div class="equipment-hour-row"><span>F'+x.front+' · '+x.equipment+'</span><i><b style="width:'+((x.values['Motor Ligado']||0)/chartMax*100).toFixed(1)+'%"></b></i><strong>'+fmt(x.values['Motor Ligado']||0)+' h</strong></div>').join('');
  const elevatorRecords=records.filter(x=>Number.isFinite(x.values['Hora Elevador']));
  const elevatorMax=Math.max(1,...elevatorRecords.map(x=>x.values['Hora Elevador']));
  el('elevator-hours-list').innerHTML=elevatorRecords.length?elevatorRecords
    .sort((a,b)=>b.values['Hora Elevador']-a.values['Hora Elevador'])
    .map(x=>'<div class="elevator-hour-row"><span class="elevator-front">F'+x.front+'</span><b class="elevator-equipment">'+x.equipment+'</b><i><b style="width:'+(x.values['Hora Elevador']/elevatorMax*100).toFixed(1)+'%"></b></i><strong>'+fmt(x.values['Hora Elevador'])+' h</strong></div>').join('')
    :'<p class="empty-elevator">Hora elevador não informada para a seleção atual.</p>';
  el('equipment-time-head').innerHTML='<tr><th>FRENTE / EQUIPAMENTO</th>'+timeFields.map(([key,label])=>'<th>'+label+' · h*</th>').join('')+'</tr>';
  el('equipment-time-body').innerHTML=fronts.map(front=>{
    const data=equipmentTimes[front],items=data.equipment;
    const group='<tr class="time-front-group"><td colspan="11">F'+front+' <span>'+items.length+' equipamentos · '+data.sourceFile+' · '+data.days+' dias com registros</span></td></tr>';
    const rows=items.map(item=>'<tr><td class="time-equipment-id">'+item.equipment+' <small>'+item.days+' dias</small></td>'+timeFields.map(([key])=>{
      const value=item.values[key];
      if(!Number.isFinite(value))return '<td class="time-missing" title="Sem valor numérico neste equipamento">—</td>';
      const isOutlier=value>744||value<0;
      const validCount=item.counts[key]||0;
      return '<td class="'+(isOutlier?'time-anomaly':'')+'" title="'+(isOutlier?'Valor fora do limite de 744 h no período; conferir a fonte':'Soma das células numéricas disponíveis')+' · '+validCount+' registros com valor">'+fmt(value)+'</td>';
    }).join('')+'</tr>').join('');
    const subtotal='<tr class="time-subtotal"><td>Subtotal F'+front+'</td>'+timeFields.map(([key])=>{const value=valueTotal(items,key),bad=value>744||value<0;return '<td class="'+(bad?'time-anomaly':'')+'">'+fmt(value)+'</td>'}).join('')+'</tr>';
    return group+rows+subtotal;
  }).join('');
}
timeFrontSelect.addEventListener('change',renderEquipmentTimes);
renderEquipmentTimes();
Object.entries(DATA.telemetry).forEach(([front,t])=>{
  const source=el('source-'+front),fileName=el('source-name-'+front);
  if(source)source.textContent=(currentMonth===DEFAULT_MONTH?'filtro F'+front+' · ':'')+t.equipment+' equipamentos';
  if(fileName)fileName.textContent=t.sourceFile||('Frente '+front);
});
const hasElevator=Object.values(equipmentTimes).some(group=>group.equipment.some(item=>Number.isFinite(item.values['Hora Elevador'])));
const hasPatio=Object.values(equipmentTimes).some(group=>group.equipment.some(item=>Number.isFinite(item.values['Tempo Pátio'])));
const elevatorEquipmentCount=Object.values(equipmentTimes).reduce((n,group)=>n+group.equipment.filter(item=>Number.isFinite(item.values['Hora Elevador'])).length,0);
const elevatorHours=Object.values(equipmentTimes).reduce((n,group)=>n+group.equipment.reduce((sum,item)=>sum+(Number.isFinite(item.values['Hora Elevador'])?item.values['Hora Elevador']:0),0),0);
el('elevator-status').textContent=hasElevator?fmt(elevatorHours)+' h em '+elevatorEquipmentCount+' equipamentos.':'Não informada neste mês.';
el('elevator-badge').textContent=hasElevator?fmt(elevatorHours)+' h':'SEM DADO';
el('patio-status').textContent=hasPatio?'Informado para '+Object.values(equipmentTimes).reduce((n,group)=>n+group.equipment.filter(item=>Number.isFinite(item.values['Tempo Pátio'])).length,0)+' equipamentos.':'Não informado neste mês.';
el('patio-badge').textContent=hasPatio?'INFORMADO':'SEM DADO';
el('palha-table').innerHTML=DATA.fronts.map(f=>'<tr><td><span class="mini-front">F'+f.id+'</span></td><td>'+fmt(DATA.palha.Terceiros[f.id])+'</td><td>'+fmt(DATA.palha.Próprios[f.id])+'</td></tr>').join('');
// Executive CSV: front summaries, fleet summaries and available time indicators.
el('download-csv').addEventListener('click',()=>{const rows=[['Grupo','Frente / Frota','Indicador','Valor','Unidade']];for(const f of DATA.fronts)rows.push(['Frente','F'+f.id,'Densidade',f.density,'t'],['Frente','F'+f.id,'Produção geral',f.production,'t']);for(const f of fleetRows)rows.push(['Frota de equipamentos','F'+f.id,'Colhedoras',f.harvesters,'t'],['Frota de equipamentos','F'+f.id,'Trações',f.tractors,'t']);for(const [cat,value]of Object.entries(DATA.truckTotals))rows.push(['Frota de caminhões',cat,'Produção',value,'t']);for(const [front,t]of Object.entries(DATA.telemetry))rows.push(['Tempos operacionais','F'+front,'Motor ligado',t.motor,'h*'],['Tempos operacionais','F'+front,'Trabalhando',t.working,'h*']);for(const [front,group]of Object.entries(equipmentTimes))for(const item of group.equipment)for(const [field,label]of timeFields)rows.push(['Tempo por equipamento','F'+front+' · '+item.equipment,label,Object.hasOwn(item.values,field)?item.values[field]:'', 'h*']);const csv='\ufeff'+rows.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(';')).join('\r\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download='axiagro-resumo-executivo-'+currentMonth+'.csv';a.click();URL.revokeObjectURL(a.href)});
el('print-button').addEventListener('click',()=>window.print());
el('presentation-button').addEventListener('click',async()=>{if(!document.fullscreenElement){await document.documentElement.requestFullscreen?.();document.body.classList.add('presentation-mode')}else{await document.exitFullscreen?.();document.body.classList.remove('presentation-mode')}});document.addEventListener('fullscreenchange',()=>{document.body.classList.toggle('presentation-mode',Boolean(document.fullscreenElement));el('presentation-button').querySelector('span').textContent=document.fullscreenElement?'Sair da apresentação':'Apresentar'});
loadReportsFromCloud().finally(subscribeToCloud);
el('menu-toggle').addEventListener('click',()=>el('sidebar').classList.toggle('sidebar-open'));
document.querySelectorAll('.nav-link').forEach(a=>a.addEventListener('click',()=>{document.querySelectorAll('.nav-link').forEach(x=>x.classList.remove('active'));a.classList.add('active');el('sidebar').classList.remove('sidebar-open')}));
if('IntersectionObserver'in window){const obs=new IntersectionObserver(entries=>{const visible=entries.filter(x=>x.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];if(visible)document.querySelectorAll('.nav-link').forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+visible.target.id))},{rootMargin:'-18% 0px -68% 0px',threshold:[0,.2,.5]});document.querySelectorAll('main > section[id], main[id]').forEach(section=>obs.observe(section))}
