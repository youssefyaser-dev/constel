// Sample: how the modules of a small shop codebase depend on each other.
export const nodes = [
  'app','router','auth','session','cart','catalog','search','orders','payments','invoices','mailer','queue','db','cache','logger','config','i18n','ui','theme','analytics','admin','reports','uploads','webhooks'
].map((id, i) => ({ id, group: ['core','core','security','security','shop','shop','shop','shop','billing','billing','infra','infra','data','data','infra','core','ui','ui','ui','insight','ops','insight','infra','billing'][i] }));
export const edges = [
  ['app','router'],['app','config'],['app','logger'],['router','auth'],['router','catalog'],['router','cart'],['router','orders'],['router','admin'],
  ['auth','session'],['session','cache'],['session','db'],['cart','catalog'],['cart','session'],['catalog','search'],['catalog','db'],['catalog','cache'],['search','db'],
  ['orders','payments'],['orders','cart'],['orders','db'],['orders','queue'],['payments','invoices'],['payments','webhooks'],['invoices','mailer'],['invoices','db'],
  ['mailer','queue'],['queue','logger'],['db','config'],['cache','config'],['ui','theme'],['ui','i18n'],['router','ui'],['analytics','db'],['reports','analytics'],['admin','reports'],['admin','uploads'],['uploads','queue'],['webhooks','queue'],['analytics','logger']
];
