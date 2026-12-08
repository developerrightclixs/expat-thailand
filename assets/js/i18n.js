/* Prototype translations (main screens only). English lives in the HTML itself.
 * Machine-drafted: native-speaker review is required before launch.
 * WordPress: replace this file with WPML or Polylang. */
window.EXI18n = (function () {
  'use strict';
  const order = ['th', 'zh', 'es', 'pt', 'ru'];
  /* key: [Thai, Chinese, Spanish, Portuguese, Russian] */
  const t = {
    'nav.home': ['หน้าแรก', '首页', 'Inicio', 'Início', 'Главная'],
    'nav.membership': ['สมาชิก', '会员', 'Membresía', 'Associação', 'Членство'],
    'nav.members': ['พื้นที่สมาชิก', '会员专区', 'Área de miembros', 'Área de membros', 'Для участников'],
    'nav.videos': ['วิดีโอ', '视频', 'Videos', 'Vídeos', 'Видео'],
    'nav.cpa': ['CPA-Thailand', 'CPA-Thailand', 'CPA-Thailand', 'CPA-Thailand', 'CPA-Thailand'],
    'nav.join': ['สมัครสมาชิก', '立即加入', 'Únase', 'Associe-se', 'Вступить'],
    'nav.dash': ['เข้าสู่ระบบทีมงาน', '团队登录', 'Acceso equipo', 'Acesso da equipe', 'Вход для команды'],

    'hero.eyebrow': ['ศูนย์กลางหลายภาษาสำหรับผู้พำนักระยะยาว', '长住外籍人士的多语言服务中心', 'El centro multilingüe para residentes extranjeros', 'O portal multilíngue para residentes estrangeiros', 'Многоязычный центр для экспатов'],
    'hero.title': ['ใช้ชีวิตในประเทศไทยได้อย่างมั่นใจ', '安心定居泰国', 'Viva en Tailandia con confianza', 'Viva na Tailândia com confiança', 'Живите в Таиланде уверенно'],
    'hero.text': ['ข้อมูลท้องถิ่นที่เชื่อถือได้ บริการที่ตรวจสอบแล้ว และชุมชนสมาชิก ใน 5 ภูมิภาคและ 6 ภาษา', '可信的本地资讯、实用服务和会员社区，覆盖五个地区、六种语言。', 'Información local fiable, servicios útiles y una comunidad de miembros en cinco regiones y seis idiomas.', 'Informação local confiável, serviços úteis e uma comunidade de membros em cinco regiões e seis idiomas.', 'Надёжная местная информация, полезные услуги и сообщество участников в пяти регионах на шести языках.'],
    'hero.select': ['เลือกภูมิภาคของคุณ', '选择您的地区', 'Elija su región', 'Escolha sua região', 'Выберите регион'],
    'hero.explore': ['สำรวจภูมิภาค', '查看该地区', 'Explorar región', 'Explorar região', 'Открыть регион'],
    'hero.join': ['ดูแพ็กเกจสมาชิก', '查看会员方案', 'Ver planes', 'Ver planos', 'Тарифы'],
    'hero.watch': ['ชมวิดีโอตัวอย่าง', '观看示例视频', 'Ver video de muestra', 'Ver vídeo de amostra', 'Смотреть видео'],
    'stat.regions': ['ศูนย์ภูมิภาค', '地区中心', 'centros regionales', 'centros regionais', 'региональных центров'],
    'stat.languages': ['ภาษา', '种语言', 'idiomas', 'idiomas', 'языков'],
    'stat.topics': ['หัวข้อข้อมูล', '个资讯主题', 'temas informativos', 'temas informativos', 'информационных тем'],
    'stat.countries': ['ประเทศในแผน', '个规划国家', 'países previstos', 'países planejados', 'страны в плане'],

    'regions.eyebrow': ['ห้าภูมิภาค', '五大地区', 'Cinco regiones', 'Cinco regiões', 'Пять регионов'],
    'regions.title': ['ความรู้ท้องถิ่นจากคนในพื้นที่', '来自当地的一手信息', 'Conocimiento local, desde cada ciudad', 'Conhecimento local, cidade por cidade', 'Местные знания из каждого города'],
    'regions.text': ['แต่ละภูมิภาคมีผู้อำนวยการฝ่ายสมาชิกที่อัปเดตข้อมูลล่าสุด', '每个地区都有会员事务总监发布最新本地动态。', 'Cada región tiene un Director de Atención al Miembro que publica novedades locales.', 'Cada região tem um Diretor de Membros que publica novidades locais.', 'В каждом регионе директор по работе с участниками публикует местные новости.'],
    'regions.updates': ['ข่าวอัปเดตล่าสุด', '最新本地动态', 'Novedades locales', 'Novidades locais', 'Местные новости'],

    'benefits.eyebrow': ['สิทธิประโยชน์สมาชิก', '会员权益', 'Beneficios', 'Benefícios', 'Преимущества'],
    'benefits.title': ['ทุกอย่างที่ต้องใช้หลังเดินทางมาถึง', '抵达之后所需的一切', 'Todo lo que necesita después de llegar', 'Tudo o que você precisa depois de chegar', 'Всё, что нужно после переезда'],
    'b1.title': ['ที่พักให้เช่า', '房屋租赁', 'Alquileres', 'Aluguéis', 'Аренда жилья'],
    'b1.text': ['คอนโดและบ้านเช่าแยกตามภูมิภาค', '按地区划分的公寓与房屋。', 'Condominios y casas por región.', 'Apartamentos e casas por região.', 'Квартиры и дома по регионам.'],
    'b2.title': ['บริการท้องถิ่น', '本地服务', 'Servicios locales', 'Serviços locais', 'Местные услуги'],
    'b2.text': ['บริการวิชาชีพและช่างจากธุรกิจท้องถิ่น', '来自本地商家的专业与技术服务。', 'Profesionales y oficios de negocios locales.', 'Profissionais e técnicos de negócios locais.', 'Специалисты и мастера местного бизнеса.'],
    'b3.title': ['ประกาศซื้อขาย', '分类广告', 'Clasificados', 'Classificados', 'Объявления'],
    'b3.text': ['ซื้อ ขาย และแลกเปลี่ยนกับสมาชิก', '会员之间买卖与交换。', 'Compre, venda e intercambie entre miembros.', 'Compre, venda e troque entre membros.', 'Покупка, продажа и обмен.'],
    'b4.title': ['สัตว์เลี้ยงและสัตวแพทย์', '宠物与兽医', 'Mascotas y veterinarios', 'Pets e veterinários', 'Питомцы и ветеринары'],
    'b4.text': ['คลินิกและบริการดูแลสัตว์เลี้ยง', '诊所与宠物照护服务。', 'Clínicas y cuidado de mascotas.', 'Clínicas e cuidados para pets.', 'Клиники и уход за животными.'],

    'video.eyebrow': ['คลังวิดีโอ', '视频库', 'Videoteca', 'Videoteca', 'Видеотека'],
    'video.title': ['วิดีโอสั้นพร้อมคำบรรยายในภาษาของคุณ', '带母语字幕的短视频', 'Videos cortos con subtítulos en su idioma', 'Vídeos curtos com legendas no seu idioma', 'Короткие видео с субтитрами на вашем языке'],
    'video.text': ['เสียงบรรยายนอกจอและคำบรรยายใต้ภาพ ออกแบบให้แปลได้ง่าย', '画外音配合同步字幕，便于翻译成多种语言。', 'Narración en off y subtítulos sincronizados, pensados para traducirse.', 'Narração em off e legendas sincronizadas, prontas para tradução.', 'Закадровый голос и синхронные субтитры, удобные для перевода.'],
    'video.cta': ['เปิดคลังวิดีโอ', '打开视频库', 'Abrir videoteca', 'Abrir videoteca', 'Открыть видеотеку'],
    'cpa.eyebrow': ['บริการแยกที่เชื่อมโยงกัน', '关联的独立服务', 'Un servicio conectado', 'Um serviço conectado', 'Связанный сервис'],
    'cpa.title': ['CPA-Thailand: ตรวจเยี่ยมสุขภาวะถึงบ้าน', 'CPA-Thailand：上门健康关怀', 'CPA-Thailand: visitas de bienestar a domicilio', 'CPA-Thailand: visitas de bem-estar em casa', 'CPA-Thailand: визиты заботы на дом'],
    'cpa.text': ['ช่างเทคนิคการแพทย์ที่ผ่านการอบรมและพูดได้หลายภาษา ประเมินความปลอดภัยและความเป็นอยู่ ไม่ใช่การทดแทนการรักษาทางการแพทย์', '经培训的多语种医疗技术员上门评估健康与安全。不能替代医疗诊治。', 'Técnicos sanitarios multilingües evalúan bienestar y seguridad. No sustituye la atención médica.', 'Técnicos de saúde multilíngues avaliam bem-estar e segurança. Não substitui cuidados médicos.', 'Обученные многоязычные медтехники оценивают самочувствие и безопасность. Не заменяет медицинскую помощь.'],
    'cpa.cta': ['นัดหมายการประเมิน', '预约评估', 'Reservar evaluación', 'Agendar avaliação', 'Записаться'],
    'biz.title': ['สำหรับธุรกิจท้องถิ่น', '面向本地商家', 'Para negocios locales', 'Para negócios locais', 'Местному бизнесу'],
    'biz.text': ['เข้าถึงลูกค้าที่พำนักระยะยาวและมีกำลังซื้อ', '接触稳定的长住客户群体。', 'Llegue a clientes de larga estancia.', 'Alcance clientes de longa estadia.', 'Находите долгосрочных клиентов.'],
    'rd.title': ['สำหรับผู้อำนวยการภูมิภาค', '面向地区总监', 'Para Directores Regionales', 'Para Diretores Regionais', 'Региональным директорам'],
    'rd.text': ['อัปเดตข้อมูลจากแล็ปท็อปได้ทุกที่ รายได้ตามผลงานของภูมิภาค', '用笔记本即可发布内容，收入与地区业绩挂钩。', 'Publique desde cualquier portátil; su ingreso crece con su región.', 'Publique de qualquer notebook; sua renda cresce com a região.', 'Публикуйте с любого ноутбука; доход зависит от региона.'],
    'cta.title': ['พร้อมเริ่มชีวิตในไทยแล้วหรือยัง', '准备好开启泰国生活了吗？', '¿Listo para su vida en Tailandia?', 'Pronto para a vida na Tailândia?', 'Готовы к жизни в Таиланде?'],

    'price.eyebrow': ['สมาชิก', '会员', 'Membresía', 'Associação', 'Членство'],
    'price.title': ['เลือกแพ็กเกจที่เหมาะกับคุณ', '选择适合您的方案', 'Elija su plan', 'Escolha seu plano', 'Выберите тариф'],
    'price.text': ['เริ่มต้นด้วยการเข้าถึงพื้นที่สมาชิกและข้อมูลเฉพาะของทั้งห้าภูมิภาค', '解锁会员专区及五个地区的专属信息。', 'Acceda al área de miembros y a la información de las cinco regiones.', 'Acesse a área de membros e as informações das cinco regiões.', 'Доступ в закрытый раздел и к информации по пяти регионам.'],
    'plan.free': ['ทดลองใช้ฟรี', '免费试用', 'Prueba gratis', 'Teste grátis', 'Пробный период'],
    'plan.six': ['6 เดือน', '6 个月', '6 meses', '6 meses', '6 месяцев'],
    'plan.year': ['12 เดือน + ฟรี 2 เดือน', '12 个月 + 赠 2 个月', '12 meses + 2 gratis', '12 meses + 2 grátis', '12 месяцев + 2 бесплатно'],
    'plan.best': ['คุ้มที่สุด', '最超值', 'Mejor valor', 'Melhor valor', 'Выгоднее всего'],
    'plan.f.public': ['คู่มือและวิดีโอสาธารณะ', '公开指南与视频', 'Guías y videos públicos', 'Guias e vídeos públicos', 'Открытые гиды и видео'],
    'plan.f.preview': ['ดูตัวอย่างพื้นที่สมาชิก', '预览会员专区', 'Vista del área de miembros', 'Prévia da área de membros', 'Обзор закрытого раздела'],
    'plan.f.nocard': ['ไม่ผูกมัด', '无需承诺', 'Sin compromiso', 'Sem compromisso', 'Без обязательств'],
    'plan.f.full': ['เข้าถึงพื้นที่สมาชิกเต็มรูปแบบ', '完整会员专区', 'Área de miembros completa', 'Área de membros completa', 'Полный доступ'],
    'plan.f.regions': ['ครบทั้งห้าภูมิภาค', '覆盖五个地区', 'Las cinco regiones', 'As cinco regiões', 'Все пять регионов'],
    'plan.f.post': ['ลงประกาศได้', '发布分类信息', 'Publicar anuncios', 'Publicar anúncios', 'Размещение объявлений'],
    'plan.f.free2': ['ฟรีเพิ่ม 2 เดือน', '额外赠送 2 个月', '2 meses adicionales gratis', '2 meses extras grátis', '2 месяца в подарок'],
    'plan.f.cert': ['บัตรประเมิน CPA ฟรี 1 ครั้ง (เมื่อต่ออายุอัตโนมัติ)', '赠送一次 CPA 评估券（需开通自动续费）', '1 evaluación CPA gratis (con renovación automática)', '1 avaliação CPA grátis (com renovação automática)', '1 бесплатная оценка CPA (при автопродлении)'],
    'plan.choose': ['เลือกแพ็กเกจ', '选择此方案', 'Elegir plan', 'Escolher plano', 'Выбрать'],
    'join.title': ['สมัครสมาชิก (ตัวอย่าง)', '注册会员（演示）', 'Registro (demostración)', 'Cadastro (demonstração)', 'Регистрация (демо)'],
    'join.name': ['ชื่อ-นามสกุล', '姓名', 'Nombre completo', 'Nome completo', 'Имя и фамилия'],
    'join.email': ['อีเมล', '电子邮箱', 'Correo electrónico', 'E-mail', 'Эл. почта'],
    'join.region': ['ภูมิภาคของคุณ', '您的地区', 'Su región', 'Sua região', 'Ваш регион'],
    'join.next': ['ถัดไป', '下一步', 'Siguiente', 'Avançar', 'Далее'],
    'join.back': ['ย้อนกลับ', '上一步', 'Atrás', 'Voltar', 'Назад'],
    'join.pay': ['ยืนยัน (ไม่มีการเรียกเก็บเงิน)', '确认（不会扣款）', 'Confirmar (sin cargo)', 'Confirmar (sem cobrança)', 'Подтвердить (без оплаты)'],
    'join.done': ['ยินดีต้อนรับ!', '欢迎加入！', '¡Bienvenido!', 'Bem-vindo!', 'Добро пожаловать!'],
    'join.enter': ['เข้าสู่พื้นที่สมาชิก', '进入会员专区', 'Entrar al área de miembros', 'Entrar na área de membros', 'Войти в раздел'],
    'footer.about': ['ศูนย์ข้อมูลหลายภาษาสำหรับผู้พำนักระยะยาวในประเทศไทย', '为在泰长住人士提供的多语言资讯中心。', 'Centro multilingüe para residentes extranjeros en Tailandia.', 'Portal multilíngue para residentes estrangeiros na Tailândia.', 'Многоязычный центр для экспатов в Таиланде.'],
    'footer.explore': ['สำรวจ', '浏览', 'Explorar', 'Explorar', 'Разделы'],
    'footer.countries': ['ประเทศ', '国家', 'Países', 'Países', 'Страны'],
    'footer.contact': ['ติดต่อ', '联系方式', 'Contacto', 'Contato', 'Контакты'],
  };
  const dict = {};
  order.forEach((code, i) => {
    dict[code] = {};
    Object.keys(t).forEach((key) => { dict[code][key] = t[key][i]; });
  });
  const names = { en: 'English', th: 'ไทย', zh: '中文', es: 'Español', pt: 'Português', ru: 'Русский' };
  return { dict, names };
})();
