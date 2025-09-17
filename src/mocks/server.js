import { createServer, Model, Factory, Response, belongsTo, hasMany } from 'miragejs';
import { faker, fakerRU } from '@faker-js/faker';



const GENDERS = ['male', 'female'];
const CITIES = ['Москва', 'Санкт-Петербург', 'Казань', 'Новосибирск', 'Екатеринбург', 'Самара', 'Воронеж', 'Нижний Новгород'];
const STATUSES = ['active', 'archived'];
const CONTACT_TYPES = ['phone', 'email', 'telegram', 'whatsapp', 'linkedin', 'website'];
const EVENT_COLORS = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6'];


function ageFromBirthDate(iso) {
    const d = new Date(iso);
    const diff = Date.now() - d.getTime();
    return Math.abs(new Date(diff).getUTCFullYear() - 1970);
}

function rnd(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function iso(d) { return d.toISOString().slice(0, 10); }

function lastNDates(n) {
    const out = [];
    for (let i = n - 1; i >= 0; i--) {
        const d = new Date(); d.setDate(d.getDate() - i);
        out.push(iso(d));
    }
    return out;
}

function multiTimeseries(days, seriesSpec) {
    const dates = lastNDates(days);
    const ctx = Object.fromEntries(Object.entries(seriesSpec).map(([k, s]) => [k, { curr: s.base }]));
    return dates.map(date => {
        const row = { date };
        for (const [k, spec] of Object.entries(seriesSpec)) {
            const jitter = (Math.random() - .5) * 2 * (spec.vol ?? 0.15);
            ctx[k].curr = Math.max(0, Math.round(ctx[k].curr + spec.base * jitter));
            row[k] = ctx[k].curr;
        }
        return row;
    });
}

function monthlySeries({ base = 20000, vol = 0.2 } = {}) {
    const out = [];
    let curr = base;
    const now = new Date();
    for (let i = 11; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        curr = Math.max(0, Math.round(curr + base * ((Math.random() - .5) * 2 * vol)));
        out.push({ month: d.toISOString().slice(0, 7), value: curr });
    }
    return out;
}


export function makeServer({ environment = 'development', count = 50000 } = {}) {
    return createServer({
        environment,

        models: {
            citizen: Model.extend({
                documents: hasMany(),
                familyMembers: hasMany(),
                educationRecords: hasMany(),
                contacts: hasMany(),
            }),
            document: Model.extend({ citizen: belongsTo() }),
            familyMember: Model.extend({ citizen: belongsTo() }),
            educationRecord: Model.extend({ citizen: belongsTo() }),
            contact: Model.extend({ citizen: belongsTo() }),
            product: Model.extend({}),
            event: Model.extend({}),

        },

        factories: {
            citizen: Factory.extend({
                id(i) {
                    return `c_${i + 1}`;
                },
                avatarUrl(i) {
                    const seed = `citizen_${i + 1}`;
                    const styles = ['adventurer', 'avataaars', 'bottts', 'big-ears', 'micah', 'notionists'];
                    const style = styles[i % styles.length];
                    return `https://api.dicebear.com/7.x/${style}/png?seed=${encodeURIComponent(seed)}&size=160&radius=50&backgroundType=gradientLinear`;
                },
                coverUrl(i) {
                    return `https://picsum.photos/1200/300?random=${i + 1}`;
                },
                jobTitle() { return faker.person.jobTitle(); },
                gender() { return faker.helpers.arrayElement(GENDERS); },
                lastName() { return faker.person.lastName(); },
                firstName() { return faker.person.firstName(); },
                middleName() { return faker.person.middleName(); },
                birthDate() { return faker.date.birthdate({ min: 18, max: 90, mode: 'age' }).toISOString().slice(0, 10); },
                city() { return faker.helpers.arrayElement(CITIES); },
                phone() { return faker.phone.number('+7 9## ###-##-##'); },
                email() { return faker.internet.email().toLowerCase(); },
                status() { return faker.helpers.arrayElement(STATUSES); },
                updatedAt() { return faker.date.recent({ days: 120 }).toISOString(); },
                familyCount()   { return faker.number.int({ min: 1, max: 4 }); },
                educationLevel() { return faker.helpers.arrayElement(['secondary', 'college', 'higher', 'postgraduate']); },
                docsCount()     { return faker.number.int({ min: 1, max: 6 }); },
                eduCount()      { return faker.number.int({ min: 1, max: 3 }); },
                contactsCount() { return faker.number.int({ min: 1, max: 3 }); },
            }),

            document: Factory.extend({
                id() { return faker.string.uuid(); },
                type() { return faker.helpers.arrayElement(['passport', 'id_card', 'driver_license', 'birth_cert']); },
                series() { return faker.string.alphanumeric(2).toUpperCase(); },
                number() { return faker.string.numeric(6); },
                issuedAt() { return faker.date.past({ years: 15 }).toISOString().slice(0, 10); },
                validUntil() { return faker.date.future({ years: 5 }).toISOString().slice(0, 10); },
            }),

            familyMember: Factory.extend({
                id() { return faker.string.uuid(); },
                relation() { return faker.helpers.arrayElement(['spouse', 'child', 'parent', 'sibling', 'other']); },
                fullName() { return `${faker.person.lastName()} ${faker.person.firstName()} ${faker.person.middleName()}`; },
                birthDate() { return faker.date.birthdate({ min: 0, max: 90, mode: 'age' }).toISOString().slice(0, 10); },
            }),

            educationRecord: Factory.extend({
                id() { return faker.string.uuid(); },
                institution() { return faker.company.name(); },
                degree() { return faker.helpers.arrayElement(['bachelor', 'master', 'phd', 'mba', 'college', 'secondary', 'other']); },
                field() { return faker.helpers.arrayElement(['Computer Science', 'Law', 'Economics', 'Medicine', 'Psychology', 'Math', 'Languages']); },
                startDate() { return faker.date.past({ years: 20 }).toISOString().slice(0, 10); },
                endDate() {
                    if (faker.datatype.boolean({ probability: 0.25 })) return null;
                    return faker.date.recent({ days: 3650 }).toISOString().slice(0, 10);
                },
            }),

            contact: Factory.extend({
                id() { return faker.string.uuid(); },
                type() { return faker.helpers.arrayElement(CONTACT_TYPES); },
                label() { return faker.helpers.arrayElement(['work', 'home', 'main', 'alt']); },
                value() {
                    const t = this.type;
                    switch (t) {
                        case 'phone': return faker.phone.number('+7 9## ###-##-##');
                        case 'email': return faker.internet.email().toLowerCase();
                        case 'telegram': return '@' + faker.internet.userName().toLowerCase();
                        case 'whatsapp': return faker.phone.number('+7 9## ###-##-##');
                        case 'linkedin': return `https://www.linkedin.com/in/${faker.internet.userName().toLowerCase()}`;
                        case 'website': return faker.internet.url();
                        default: return faker.internet.userName().toLowerCase();
                    }
                },
            }),

            product: Factory.extend({
                id() { return faker.string.uuid(); },
                title() { return faker.commerce.productName(); },
                category() { return faker.commerce.department(); },
                price() { return Number(faker.commerce.price({ min: 9, max: 999, dec: 2 })); },
                rating() { return faker.number.float({ min: 3.2, max: 5, precision: 0.1 }); },
                reviews() { return faker.number.int({ min: 3, max: 180 }); },
                img() { return `https://picsum.photos/seed/${faker.string.uuid()}/600/420`; },
                description() { return faker.commerce.productDescription(); },
                stock() { return faker.number.int({ min: 0, max: 30 }); }
            }),

            event: Factory.extend({
                id() { return faker.string.uuid(); },
                title() {
                    return faker.helpers.arrayElement([
                        'Встреча', 'Звонок', 'Демо', 'Планёрка', 'Стендап', 'Интервью', 'Ретро'
                    ]);
                },
                description() { return faker.lorem.sentence(); },
                allDay() { return faker.datatype.boolean({ probability: 0.15 }); },
                color() { return faker.helpers.arrayElement(['#3b82f6','#ef4444','#10b981','#f59e0b','#8b5cf6']); },
                textColor() { return '#ffffff'; },
                start() {
                    const d = new Date();
                    d.setDate(d.getDate() + faker.number.int({ min: -20, max: 20 }));
                    if (this.allDay) {
                        d.setHours(0, 0, 0, 0);
                    } else {
                        d.setHours(faker.number.int({ min: 8, max: 18 }), faker.number.int({ min: 0, max: 59 }), 0, 0);
                    }
                    return d.toISOString();
                },
                end() {
                    const s = new Date(this.start);
                    if (this.allDay) {
                        s.setHours(23, 59, 59, 999);
                    } else {
                        s.setHours(s.getHours() + faker.number.int({ min: 1, max: 2 }));
                    }
                    return s.toISOString();
                },
            })


        },

        seeds(server) {
            const citizens = server.createList('citizen', count);

            server.createList('product', 30);

            citizens.forEach((c) => {
                const docs = c.attrs.docsCount;
                const fam  = c.attrs.familyCount;
                const edu  = c.attrs.eduCount;
                const cons = c.attrs.contactsCount;

                for (let i = 0; i < docs; i++) server.create('document',       { citizen: c });
                for (let j = 0; j < fam;  j++) server.create('familyMember',    { citizen: c });
                for (let k = 0; k < edu;  k++) server.create('educationRecord', { citizen: c });
                for (let m = 0; m < cons; m++) server.create('contact',         { citizen: c });

                c.update({
                    docsCount:     c.documents.models.length,
                    familyCount:   c.familyMembers.models.length,
                    eduCount:      c.educationRecords.models.length,
                    contactsCount: c.contacts.models.length,
                });
            });
            server.createList('product', 36);
            server.createList('event', 18);


        },


        routes() {
            this.namespace = 'api';
            this.timing = 250;

            this.post('/citizens', (schema, request) => {
                const payload = JSON.parse(request.requestBody || '{}');

                const seedBase =
                    (payload.email && String(payload.email).toLowerCase()) ||
                    (payload.phone && String(payload.phone)) ||
                    `${payload.lastName || ''}_${payload.firstName || ''}_${payload.middleName || ''}_${payload.birthDate || ''}`.trim() ||
                    String(Date.now());

                const seed = encodeURIComponent(seedBase);

                const created = schema.citizens.create({
                    ...payload,
                    id: `c_${Date.now()}`,
                    avatarUrl: `https://api.dicebear.com/7.x/notionists/png?seed=${seed}&size=160&radius=50&backgroundType=gradientLinear`,
                    coverUrl: `https://picsum.photos/1200/300?random=${seed}`,
                    updatedAt: new Date().toISOString(),
                    familyCount: 0,
                    docsCount: 0,
                    eduCount: 0,
                    contactsCount: 0,
                });

                return created.attrs;
            });


            this.get('/citizens', (schema, request) => {
                const { q = '', gender, city, status, age_gte, age_lte, sort = 'updatedAt:desc', page = '1', limit = '50' } = request.queryParams;

                const pageNum = parseInt(page, 10) || 1;
                const pageSize = Math.min(parseInt(limit, 10) || 50, 500);

                let rows = schema.all('citizen').models.map((m) => ({
                    ...m.attrs,
                    docsCount:     m.documents.models.length,
                    familyCount:   m.familyMembers.models.length,
                    eduCount:      m.educationRecords.models.length,
                    contactsCount: m.contacts.models.length,
                }));


                const qNorm = q.trim().toLowerCase();
                if (qNorm) {
                    rows = rows.filter((x) => {
                        const fio = `${x.lastName} ${x.firstName} ${x.middleName}`.toLowerCase();
                        return fio.includes(qNorm) || x.email?.toLowerCase().includes(qNorm) || x.phone?.toLowerCase().includes(qNorm);
                    });
                }
                if (gender) rows = rows.filter((x) => x.gender === gender);
                if (city) rows = rows.filter((x) => x.city === city);
                if (status) rows = rows.filter((x) => x.status === status);
                if (age_gte) rows = rows.filter((x) => ageFromBirthDate(x.birthDate) >= Number(age_gte));
                if (age_lte) rows = rows.filter((x) => ageFromBirthDate(x.birthDate) <= Number(age_lte));

                if (sort) {
                    const [key, dir = 'asc'] = sort.split(':');
                    const mul = dir === 'desc' ? -1 : 1;
                    rows.sort((a, b) => {
                        const va = a[key], vb = b[key];
                        if (va == null && vb == null) return 0;
                        if (va == null) return 1;
                        if (vb == null) return -1;
                        if (va < vb) return -1 * mul;
                        if (va > vb) return 1 * mul;
                        return 0;
                    });
                }

                const total = rows.length;
                const start = (pageNum - 1) * pageSize;
                const end = start + pageSize;
                const data = rows.slice(start, end);

                return { data, page: pageNum, limit: pageSize, total };
            });


            this.get('/citizens/:id', (schema, request) => {
                const id = request.params.id;
                const rec = schema.find('citizen', id);
                if (!rec) return new Response(404, {}, { error: 'Not found' });

                return {
                    ...rec.attrs,
                    docsCount:     rec.documents.models.length,
                    familyCount:   rec.familyMembers.models.length,
                    eduCount:      rec.educationRecords.models.length,
                    contactsCount: rec.contacts.models.length,
                };
            });



            this.patch('/citizens/:id', (schema, request) => {
                const id = request.params.id;
                const json = JSON.parse(request.requestBody || '{}');
                const rec = schema.find('citizen', id);
                if (!rec) return new Response(404, {}, { error: 'Not found' });
                rec.update({ ...json, updatedAt: new Date().toISOString() });
                return rec.attrs;
            });


            this.get('/citizens/:id/documents', (schema, request) => {
                const id = request.params.id;
                const citizen = schema.find('citizen', id);
                if (!citizen) return new Response(404, {}, { error: 'Not found' });
                return citizen.documents.models.map((m) => m.attrs);
            });

            this.post('/citizens/:id/documents', (schema, request) => {
                const id = request.params.id;
                const citizen = schema.find('citizen', id);
                if (!citizen) return new Response(404, {}, { error: 'Not found' });
                const payload = JSON.parse(request.requestBody || '{}');
                const created = schema.create('document', { ...payload, citizen });
                citizen.update({ docsCount: citizen.documents.models.length });
                return created.attrs;
            });

            this.patch('/documents/:docId', (schema, request) => {
                const { docId } = request.params;
                const payload = JSON.parse(request.requestBody || '{}');
                const doc = schema.find('document', docId);
                if (!doc) return new Response(404, {}, { error: 'Not found' });
                doc.update(payload);
                return doc.attrs;
            });

            this.del('/documents/:docId', (schema) => {
                return new Response(204);
            }, (schema, request) => {
                const { docId } = request.params;
                const doc = schema.find('document', docId);
                if (!doc) return new Response(404, {}, { error: 'Not found' });
                const citizen = doc.citizen;
                doc.destroy();
                if (citizen) citizen.update({ docsCount: citizen.documents.models.length });
                return new Response(204);
            });


            this.get('/citizens/:id/family', (schema, request) => {
                const id = request.params.id;
                const citizen = schema.find('citizen', id);
                if (!citizen) return new Response(404, {}, { error: 'Not found' });
                return citizen.familyMembers.models.map((m) => m.attrs);
            });

            this.post('/citizens/:id/family', (schema, request) => {
                const id = request.params.id;
                const citizen = schema.find('citizen', id);
                if (!citizen) return new Response(404, {}, { error: 'Not found' });
                const payload = JSON.parse(request.requestBody || '{}');
                const created = schema.create('familyMember', { ...payload, citizen });
                citizen.update({ familyCount: citizen.familyMembers.models.length });
                return created.attrs;
            });

            this.patch('/family/:famId', (schema, request) => {
                const { famId } = request.params;
                const payload = JSON.parse(request.requestBody || '{}');
                const fm = schema.find('familyMember', famId);
                if (!fm) return new Response(404, {}, { error: 'Not found' });
                fm.update(payload);
                return fm.attrs;
            });

            this.del('/family/:famId', (schema, request) => {
                const { famId } = request.params;
                const fm = schema.find('familyMember', famId);
                if (!fm) return new Response(404, {}, { error: 'Not found' });
                const citizen = fm.citizen;
                fm.destroy();
                if (citizen) citizen.update({ familyCount: citizen.familyMembers.models.length });
                return new Response(204);
            });


            this.get('/citizens/:id/education', (schema, request) => {
                const id = request.params.id;
                const citizen = schema.find('citizen', id);
                if (!citizen) return new Response(404, {}, { error: 'Not found' });
                return citizen.educationRecords.models.map((m) => m.attrs);
            });

            this.post('/citizens/:id/education', (schema, request) => {
                const id = request.params.id;
                const citizen = schema.find('citizen', id);
                if (!citizen) return new Response(404, {}, { error: 'Not found' });
                const payload = JSON.parse(request.requestBody || '{}');
                const created = schema.create('educationRecord', { ...payload, citizen });
                citizen.update({ eduCount: citizen.educationRecords.models.length });
                return created.attrs;
            });

            this.patch('/education/:edId', (schema, request) => {
                const { edId } = request.params;
                const payload = JSON.parse(request.requestBody || '{}');
                const ed = schema.find('educationRecord', edId);
                if (!ed) return new Response(404, {}, { error: 'Not found' });
                ed.update(payload);
                return ed.attrs;
            });

            this.del('/education/:edId', (schema, request) => {
                const { edId } = request.params;
                const ed = schema.find('educationRecord', edId);
                if (!ed) return new Response(404, {}, { error: 'Not found' });
                const citizen = ed.citizen;
                ed.destroy();
                if (citizen) citizen.update({ eduCount: citizen.educationRecords.models.length });
                return new Response(204);
            });


            this.get('/citizens/:id/contacts', (schema, request) => {
                const id = request.params.id;
                const citizen = schema.find('citizen', id);
                if (!citizen) return new Response(404, {}, { error: 'Not found' });
                return citizen.contacts.models.map((m) => m.attrs);
            });

            this.post('/citizens/:id/contacts', (schema, request) => {
                const id = request.params.id;
                const citizen = schema.find('citizen', id);
                if (!citizen) return new Response(404, {}, { error: 'Not found' });
                const payload = JSON.parse(request.requestBody || '{}');
                const created = schema.create('contact', { ...payload, citizen });
                citizen.update({ contactsCount: citizen.contacts.models.length });
                return created.attrs;
            });

            this.patch('/contacts/:contactId', (schema, request) => {
                const { contactId } = request.params;
                const payload = JSON.parse(request.requestBody || '{}');
                const c = schema.find('contact', contactId);
                if (!c) return new Response(404, {}, { error: 'Not found' });
                c.update(payload);
                return c.attrs;
            });

            this.del('/contacts/:contactId', (schema, request) => {
                const { contactId } = request.params;
                const c = schema.find('contact', contactId);
                if (!c) return new Response(404, {}, { error: 'Not found' });
                const citizen = c.citizen;
                c.destroy();
                if (citizen) citizen.update({ contactsCount: citizen.contacts.models.length });
                return new Response(204);
            });


            this.get('/stats', (schema) => {
                const all = schema.all('citizen').models.map((r) => r.attrs);
                const total = all.length;
                const active = all.filter((x) => x.status === 'active').length;
                const archived = total - active;

                const thirtyAgo = Date.now() - 1000 * 60 * 60 * 24 * 30;
                const createdApprox = all.filter((x) => new Date(x.updatedAt).getTime() >= thirtyAgo).length;

                const byGender = GENDERS.map((g) => ({ gender: g, value: all.filter((x) => x.gender === g).length }));

                const byCity = CITIES
                    .map((c) => ({ city: c, value: all.filter((x) => x.city === c).length }))
                    .sort((a, b) => b.value - a.value);

                const days = 20 + Math.floor(Math.random() * 11);
                const today = new Date();
                const byDay = Array.from({ length: days }).map((_, i) => {
                    const d = new Date(today); d.setDate(today.getDate() - (days - 1 - i));
                    const value = Math.floor(Math.random() * 30) + 5;
                    return { date: d.toISOString().slice(0, 10), value };
                });

                const byAgeGroups = [
                    { bucket: '18–24', gte: 18, lte: 24 },
                    { bucket: '25–34', gte: 25, lte: 34 },
                    { bucket: '35–44', gte: 35, lte: 44 },
                    { bucket: '45–54', gte: 45, lte: 54 },
                    { bucket: '55–64', gte: 55, lte: 64 },
                    { bucket: '65+',   gte: 65, lte: 200 },
                ].map(b => ({
                    bucket: b.bucket,
                    value: all.filter(x => {
                        const a = ageFromBirthDate(x.birthDate);
                        return a >= b.gte && a <= b.lte;
                    }).length
                }));

                return { total, active, archived, createdApprox, byGender, byCity, byDay, byAgeGroups };
            });


            this.get('/analytics', (schema) => {
                const all = schema.all('citizen').models.map(m => m.attrs);
                const totalUsers = all.length;
                const activeUsers = all.filter(x => x.status === 'active').length;

                const totalRevenue    = rnd(120000, 320000);
                const todaySales      = rnd(250, 820);
                const totalOrders     = rnd(1400, 2400);
                const todayOrders     = rnd(180, 520);
                const visits          = rnd(12000, 24000);
                const uniqueVisitors  = rnd(5000, 11000);
                const bounceRatePct   = +(Math.random() * 30 + 20).toFixed(2);
                const avgSessionSec   = rnd(150, 420);
                const monthlyEarnings = rnd(4500, 9800);

                const marketSeries = multiTimeseries(30, {
                    facebook: { base: 700, vol: 0.18 },
                    twitter:  { base: 420, vol: 0.22 },
                    youtube:  { base: 530, vol: 0.20 },
                });
                const last = marketSeries[marketSeries.length - 1];
                const chanSum = last.facebook + last.twitter + last.youtube || 1;
                const marketShare = [
                    { channel: 'facebook', valuePct: +(last.facebook / chanSum * 100).toFixed(2), changePct: +((Math.random()-0.5)*10).toFixed(2) },
                    { channel: 'twitter',  valuePct: +(last.twitter  / chanSum * 100).toFixed(2), changePct: +((Math.random()-0.5)*10).toFixed(2) },
                    { channel: 'youtube',  valuePct: +(last.youtube  / chanSum * 100).toFixed(2), changePct: +((Math.random()-0.5)*10).toFixed(2) },
                ];

                const revenueSources = [
                    { source: 'youtube',  value: rnd(20, 45) },
                    { source: 'facebook', value: rnd(25, 55) },
                    { source: 'twitter',  value: rnd(5, 25)  },
                ];

                const sum = revenueSources.reduce((s, x) => s + x.value, 0);
                revenueSources.forEach(x => x.value = +((x.value / sum) * 100).toFixed(2));

                const revenueMonthly = monthlySeries({ base: 25000, vol: 0.25 });
                const ordersMonthly  = monthlySeries({ base: 1600,  vol: 0.18 });

                const devices = [
                    { device: 'desktop', valuePct: rnd(40, 70), changePct: +((Math.random()-0.5)*6).toFixed(2) },
                    { device: 'mobile',  valuePct: rnd(20, 45), changePct: +((Math.random()-0.5)*6).toFixed(2) },
                    { device: 'tablet',  valuePct: rnd(3,  15), changePct: +((Math.random()-0.5)*6).toFixed(2) },
                ];
                const devSum = devices.reduce((s,x)=>s+x.valuePct,0);
                devices.forEach(d => d.valuePct = +((d.valuePct / devSum) * 100).toFixed(2));

                const spark = (n, base) => Array.from({length:n}, () => base + rnd(-10, 10));
                const mini = {
                    users:    { total: totalUsers, series: spark(12, rnd(60, 100)) },
                    timeout:  { total: rnd(300, 700), series: spark(12, rnd(40, 80)) },
                    views:    { total: rnd(5000, 12000), series: spark(12, rnd(70, 110)) },
                    session:  { total: +(avgSessionSec/60).toFixed(2), series: spark(12, rnd(3, 8)) },
                };

                const messages = [
                    { id: faker.string.uuid(), type: 'twitter',  title: '+ 1652 Followers',          text: "You're getting more and more followers, keep it up!", timeAgo: '2 hrs ago' },
                    { id: faker.string.uuid(), type: 'bag',      title: '+ 5 New Products were added!', text: 'Congratulations!', timeAgo: '4 hrs ago' },
                    { id: faker.string.uuid(), type: 'database', title: 'Database backup completed!', text: 'Download the latest backup.', timeAgo: '1 day ago' },
                    { id: faker.string.uuid(), type: 'user',     title: '+2 Friend Requests',        text: "This is great, keep it up!", timeAgo: '2 day ago' },
                ];

                const pick = (n) => faker.helpers.arrayElements(all, Math.min(n, all.length));
                const activity = pick(4).map((c) => ({
                    id: faker.string.uuid(),
                    name: `${c.firstName} ${c.lastName}`,
                    avatarUrl: c.avatarUrl,
                    text: faker.lorem.sentence({ min: 4, max: 7 }),
                    timeAgoMin: rnd(2, 120),
                }));

                const priorities = ['low','normal','high','urgent'];
                const projects = Array.from({ length: 6 }).map(() => {
                    const owner = faker.helpers.arrayElement(all);
                    const due = faker.date.soon({ days: rnd(3, 40) });
                    return {
                        id: faker.string.uuid(),
                        assigned: { name: `${owner.firstName} ${owner.lastName}`, avatarUrl: owner.avatarUrl },
                        name: faker.commerce.productName(),
                        dueDate: iso(due),
                        priority: faker.helpers.arrayElement(priorities),
                        progressPct: rnd(10, 100),
                    };
                });

                const products = Array.from({ length: 8 }).map(() => ({
                    id: faker.string.uuid(),
                    name: faker.commerce.productName(),
                    category: faker.commerce.department(),
                    price: +faker.commerce.price({ min: 9, max: 299, dec: 2 }),
                    sold: rnd(50, 500),
                    trendPct: +((Math.random()-0.5)*20).toFixed(2),
                }));

                return {
                    kpi: {
                        totalUsers, activeUsers, totalRevenue, todaySales, totalOrders, todayOrders,
                        visits, uniqueVisitors, monthlyEarnings, bounceRatePct, avgSessionSec
                    },
                    market: { series: marketSeries, share: marketShare },
                    revenue: { total: totalRevenue, bySource: revenueSources, monthly: revenueMonthly },
                    orders:  { total: totalOrders, monthly: ordersMonthly },
                    devices, mini, messages, activity, projects, products,
                };
            });



            this.get('/crm', () => {
                const pipeline = [
                    { stage: 'lead',       stageRu: 'Лид',          value: 380 },
                    { stage: 'qualified',  stageRu: 'Квалификация', value: 210 },
                    { stage: 'proposal',   stageRu: 'Предложение',  value: 120 },
                    { stage: 'won',        stageRu: 'Выиграно',     value: 75  },
                    { stage: 'lost',       stageRu: 'Проиграно',    value: 35  },
                ];
                const owners = ['Иван', 'Мария', 'Олег', 'Софья'];
                const opportunities = Array.from({ length: 40 }).map((_,i) => ({
                    id: `opp_${i+1}`,
                    title: `Сделка #${i+1}`,
                    company: faker.company.name(),
                    stage: faker.helpers.arrayElement(['lead','qualified','proposal','won','lost']),
                    stageRu: null,
                    amount: faker.number.int({ min: 50000, max: 800000 }),
                    owner: faker.helpers.arrayElement(owners),
                    closeDate: faker.date.soon({ days: 90 }).toISOString(),
                }));
                const stageMap = Object.fromEntries(pipeline.map(p => [p.stage, p.stageRu]));
                opportunities.forEach(o => { o.stageRu = stageMap[o.stage]; });

                const topManagers = owners.map(m => {
                    const mine = opportunities.filter(o => o.owner === m);
                    return { manager: m, won: mine.filter(o => o.stage === 'won').length, total: mine.length };
                });

                return { pipeline, topManagers, opportunities };
            });

            this.get('/blog', () => {
                const fx = fakerRU;
                const tagsAll = ['react','design','news','release','tips','perf'];

                const posts = Array.from({ length: 12 }).map((_, i) => {
                    const tags = fx.helpers.arrayElements(tagsAll, { min: 1, max: 3 });
                    return {
                        id: `post_${i + 1}`,
                        title: fx.lorem.sentence({ min: 3, max: 7 }),
                        excerpt: fx.lorem.sentences({ min: 2, max: 3 }),
                        coverUrl: `https://picsum.photos/seed/blog_${i + 1}/600/300`,
                        tags,
                        author: fx.person.firstName(),
                        publishedAt: fx.date.recent({ days: 90 }).toISOString(),
                        views: fx.number.int({ min: 300, max: 18000 }),
                        likes: fx.number.int({ min: 10, max: 1200 }),
                        comments: fx.number.int({ min: 0, max: 80 }),
                    };
                });

                const tags = tagsAll.map((t) => ({ tag: t, count: posts.filter((p) => p.tags.includes(t)).length }));

                const kpi = {
                    posts: posts.length,
                    views: posts.reduce((s, p) => s + p.views, 0),
                    comments: posts.reduce((s, p) => s + p.comments, 0),
                };

                return { posts, tags, kpi };
            });



            this.get('/products', (schema, request) => {
                const q = (request.queryParams.q || '').toLowerCase().trim();
                let rows = schema.all('product').models.map(m => m.attrs);
                if (q) rows = rows.filter(p =>
                    p.title.toLowerCase().includes(q) ||
                    (p.category||'').toLowerCase().includes(q));
                return rows;
            });

            this.get('/products/:id', (schema, req) => {
                const rec = schema.find('product', req.params.id);
                if (!rec) return new Response(404, {}, { error: 'not found' });
                return rec.attrs;
            });

            this.post('/orders', (schema, req) => {
                const payload = JSON.parse(req.requestBody || '{}'); // {items:[{id,qty,price}], total}
                return { ok: true, orderId: 'ORD-' + Date.now(), ...payload };
            });

            this.get('/events', (schema) => schema.all('event').models.map(m=>m.attrs));

            this.post('/events', (schema, req) => {
                const p = JSON.parse(req.requestBody || '{}');
                const created = schema.create('event', {
                    title: p.title || 'Событие',
                    description: p.description || '',
                    date: p.date, // YYYY-MM-DD
                    color: p.color || '#6366f1',
                });
                return created.attrs;
            });

            this.patch('/events/:id', (schema, req) => {
                const p = JSON.parse(req.requestBody || '{}');
                const rec = schema.find('event', req.params.id);
                if (!rec) return new Response(404, {}, { error: 'not found' });
                rec.update(p);
                return rec.attrs;
            });

            this.delete('/events/:id', (schema, req) => {
                const rec = schema.find('event', req.params.id);
                if (!rec) return new Response(404, {}, { error: 'not found' });
                rec.destroy();
                return new Response(204);
            });


            this.get('/calendar/events', (schema, request) => {
                const { from, to } = request.queryParams || {};
                let rows = schema.all('event').models.map(m => m.attrs);
                if (from) rows = rows.filter(e => new Date(e.end)   >= new Date(from));
                if (to)   rows = rows.filter(e => new Date(e.start) <= new Date(to));
                rows.sort((a,b) => new Date(a.start) - new Date(b.start));
                return rows;
            });

            this.post('/calendar/events', (schema, request) => {
                const payload = JSON.parse(request.requestBody || '{}');
                const created = schema.create('event', payload);
                return created.attrs;
            });

            this.patch('/calendar/events/:id', (schema, request) => {
                const { id } = request.params;
                const payload = JSON.parse(request.requestBody || '{}');
                const rec = schema.find('event', id);
                if (!rec) return new Response(404, {}, { error: 'Not found' });
                rec.update(payload);
                return rec.attrs;
            });

            this.del('/calendar/events/:id', (schema, request) => {
                const { id } = request.params;
                const rec = schema.find('event', id);
                if (!rec) return new Response(404, {}, { error: 'Not found' });
                rec.destroy();
                return new Response(204);
            });

            this.get('/products', (schema, request) => {
                const q = request.queryParams.q?.toLowerCase() || '';
                let products = schema.products.all().models;

                if (q) {
                    products = products.filter(p =>
                        p.title.toLowerCase().includes(q) ||
                        p.category.toLowerCase().includes(q)
                    );
                }

                return products;
            });

            this.post('/orders', (schema, request) => {
                const data = JSON.parse(request.requestBody);
                const order = schema.orders.create({ ...data, createdAt: new Date().toISOString() });
                return { orderId: order.id };
            });



            this.post('/orders', (schema, request) => {
                const attrs = JSON.parse(request.requestBody);

                if (!attrs.items || !Array.isArray(attrs.items)) {
                    return new Response(400, {}, { error: 'Invalid order items' });
                }

                return {
                    orderId: faker.string.uuid(),
                    status: 'ok'
                };
            });


            this.namespace = '';
            this.passthrough();
        },
    });
}
