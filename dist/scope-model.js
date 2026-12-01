const copy = {
  pt: {
    services: {
      web: {
        name: 'Sites e aplicações',
        delivery: 'Site ou aplicação para a tarefa principal do público, como consultar um catálogo, agendar um serviço ou acompanhar pedidos.',
        needs: 'Quem vai usar, qual tarefa precisa realizar e como ela é feita hoje.',
      },
      site: {
        name: 'Landing page + SEO local',
        delivery: 'Página com seus serviços, região atendida e um caminho direto para pedir orçamento ou agendar.',
        needs: 'Lista de serviços, fotos autorizadas, cidade ou bairros atendidos e canal de contato.',
      },
      chat: {
        name: 'Automação de WhatsApp com IA',
        delivery: 'Triagem no WhatsApp com respostas baseadas nas dúvidas frequentes e encaminhamento para uma pessoa.',
        needs: 'Número comercial, perguntas frequentes, respostas aprovadas e responsável por assumir a conversa.',
      },
      ads: {
        name: 'Gestão de tráfego pago',
        delivery: 'Campanha com público, anúncios e medição dos contatos gerados.',
        needs: 'Objetivo, região, orçamento de mídia, acesso à conta de anúncios e destino dos cliques.',
      },
    },
    discovery: 'Busca local',
    paid: 'Anúncio',
    paidAndLocal: 'Busca local ou anúncio',
    direct: 'Link de WhatsApp do negócio',
    access: 'Acesso ao site ou à aplicação',
    task: 'Consulta ou solicitação na interface',
    outcome: 'Resultado da consulta ou confirmação do pedido',
    page: 'Página do serviço',
    contact: 'Canal de contato atual',
    triage: 'Triagem no WhatsApp',
    next: 'Orçamento ou agendamento com a equipe',
    timing: {
      web: 'Primeiro definimos o fluxo principal. Você revisa um protótipo antes do desenvolvimento e testa a entrega antes da publicação.',
      site: 'Com o conteúdo em mãos, preparo a página para sua revisão. A publicação vem após a aprovação.',
      chat: 'Depois de alinhar as respostas com a equipe, testamos a triagem e a passagem para o atendimento humano.',
      ads: 'Depois de definir a verba e o destino dos cliques, preparo a campanha. A veiculação depende da aprovação dos anúncios.',
      parallel: 'Com os materiais e acessos, as frentes selecionadas podem avançar em paralelo. Confirmo o prazo após revisar esses itens.',
      adsLaunch: 'A campanha começa quando o destino dos anúncios estiver pronto.',
      chatLaunch: 'Antes de publicar o link, testamos a passagem da página para o WhatsApp.',
    },
  },
  en: {
    services: {
      web: {
        name: 'Websites and applications',
        delivery: 'A website or app built around a task such as browsing a catalogue, booking a service or tracking orders.',
        needs: 'Who will use it, what they need to do and how they do it today.',
      },
      site: {
        name: 'Landing page + local SEO',
        delivery: 'A page with your services, locations and a direct way to request a quote or book an appointment.',
        needs: 'Service list, photos cleared for publication, service area and contact channel.',
      },
      chat: {
        name: 'AI-assisted WhatsApp automation',
        delivery: 'WhatsApp intake that answers common questions and hands the conversation over to a person.',
        needs: 'Business number, common questions, approved answers and a team member who can take over.',
      },
      ads: {
        name: 'Paid campaign management',
        delivery: 'A campaign with audience targeting, ads and tracking for incoming enquiries.',
        needs: 'Campaign goal, target area, media budget, ad account access and a destination for clicks.',
      },
    },
    discovery: 'Local search',
    paid: 'Ad',
    paidAndLocal: 'Local search or ad',
    direct: 'Business WhatsApp link',
    access: 'Visit to the website or app',
    task: 'Look up information or submit a request',
    outcome: 'Search result or request confirmation',
    page: 'Service page',
    contact: 'Existing contact channel',
    triage: 'WhatsApp intake',
    next: 'Quote or booking with the team',
    timing: {
      web: 'We map the main task first. You review a prototype before development and test the working site or app before launch.',
      site: 'Once I have your content, I prepare a page for review. It goes live after you approve it.',
      chat: 'Once the team agrees on the answers, we test intake and the handoff to a person.',
      ads: 'Once we agree on the budget and destination, I set up the campaign. Ads go live after approval.',
      parallel: 'Once materials and access are ready, work on the selected services can run in parallel. I confirm timing after reviewing those inputs.',
      adsLaunch: 'The campaign starts once the ad destination is ready.',
      chatLaunch: 'Before publishing the link, we test the handoff from the page to WhatsApp.',
    },
  },
};

export function buildScope(ids, lang = 'pt') {
  const words = lang.startsWith('en') ? copy.en : copy.pt;
  const selected = new Set(ids);
  const keys = Object.keys(words.services).filter(id => selected.has(id));
  const services = keys.map(id => ({...words.services[id]}));
  if (!services.length) return {services, flow: [], timing: ''};

  const site = selected.has('site');
  const ads = selected.has('ads');
  const chat = selected.has('chat');
  const web = selected.has('web');
  let entry = web ? words.access : words.direct;
  if (site) entry = ads ? words.paidAndLocal : words.discovery;
  else if (ads) entry = words.paid;
  const flow = [entry];
  if (site) flow.push(words.page);
  if (web) flow.push(words.task);
  if (chat) flow.push(words.triage);
  else if (!web) flow.push(words.contact);
  flow.push(web && !chat ? words.outcome : words.next);

  let timing = words.timing[keys[0]];
  if (services.length > 1) {
    timing = words.timing.parallel;
    if (ads) timing += ' ' + words.timing.adsLaunch;
    else if (chat && (site || web)) timing += ' ' + words.timing.chatLaunch;
  }
  return {services, flow, timing};
}
