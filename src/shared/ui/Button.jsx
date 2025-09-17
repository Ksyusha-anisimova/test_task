export default function Button({ as:Comp='button', className='', ...props }) {
    return (
        <Comp
            className={
                'inline-flex items-center justify-center rounded-lg px-3 py-2 text-sm font-medium ' +
                'bg-slate-900 text-white hover:bg-slate-800 active:scale-[0.99] ' + className
            }
            {...props}
        />
    );
}
