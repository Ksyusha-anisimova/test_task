export default function Empty({ title = 'Пусто', subtitle = 'Нет данных', action = null }) {
    return (
        <div className="text-center py-10">
            <div className="text-lg font-medium">{title}</div>
            <div className="text-sm text-slate-500 mt-1">{subtitle}</div>
            {action && <div className="mt-3">{action}</div>}
        </div>
    );
}
