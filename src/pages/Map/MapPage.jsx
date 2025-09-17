import { useMemo, useState } from 'react';

const PRESETS = [
    { label:'Москва', lat:55.751244, lon:37.618423, z:11 },
    { label:'Санкт-Петербург', lat:59.93863, lon:30.31413, z:11 },
    { label:'Казань', lat:55.796127, lon:49.106414, z:12 },
    { label:'Екатеринбург', lat:56.838011, lon:60.597474, z:11 },
];

export default function MapPage(){
    const [q, setQ] = useState('');
    const [pos, setPos] = useState(PRESETS[0]);

    const src = useMemo(() => {
        const { lat, lon, z } = pos;
        return `https://www.openstreetmap.org/export/embed.html?bbox=${lon-0.2}%2C${lat-0.2}%2C${lon+0.2}%2C${lat+0.2}&layer=mapnik&marker=${lat}%2C${lon}&zoom=${z}`;
    }, [pos]);

    return (
        <div className="container container-responsive" style={{display:'grid', gap:12}}>
            <div className="card pad map-toolbar">
                <select className="input" value={pos.label} onChange={e=>setPos(PRESETS.find(p=>p.label===e.target.value))}>
                    {PRESETS.map(p => <option key={p.label} value={p.label}>{p.label}</option>)}
                </select>
                <input className="input map-query" placeholder="Лат,Лон (например: 55.75,37.61)" value={q} onChange={e=>setQ(e.target.value)} />
                <button className="btn" onClick={()=>{
                    const [lat,lon] = q.split(',').map(v=>Number(v.trim()));
                    if(Number.isFinite(lat) && Number.isFinite(lon)) setPos({label:`${lat.toFixed(3)}, ${lon.toFixed(3)}`, lat, lon, z:12});
                }}>Показать</button>
                <a className="btn" href={`https://www.openstreetmap.org/?mlat=${pos.lat}&mlon=${pos.lon}#map=${pos.z}/${pos.lat}/${pos.lon}`} target="_blank" rel="noreferrer">
                    Открыть в OSM ↗
                </a>
            </div>

            <div className="card pad" style={{padding:0}}>
                <iframe title="map" src={src} className="map-frame" />
            </div>
        </div>
    );
}
