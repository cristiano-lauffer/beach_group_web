//typescript:
type InputItemProps = {
    title: string;
    tipo: string;
    value?: string;
    bgColor?: string;
    focus?: string;
    textColor?: string;
    tamanho?: string;
    min?: string;
    step?: string;
    onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
};

const InputItem = ({ title, tipo, value, min, step, onChange, bgColor = "bg-white/85", focus = "focus:ring-2 focus:ring-sky-600 ", textColor = "text-primary", tamanho = "w-[265px] md:w-[245px] " }: InputItemProps) => {
    return (
        <div className={`p-2 ${tamanho}`}>
            <p>{title}:</p>
            <input
                type={tipo}
                placeholder={title}
                value={value}
                min={min}
                step={step}
                onChange={onChange}
                required
                className={`${bgColor} ${focus} ${textColor} text-sm py-1.5 px-3 outline-none  rounded-full ${tamanho} text-[12px] cursor-pointer transition-colors duration-300`}
            />
        </div>
    )
}




export default InputItem
