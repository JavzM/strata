import {useId, useState, type InputHTMLAttributes, type ChangeEvent} from "react";
import {Field, FieldTitle} from "@/components/ui/field.tsx";
import {Tooltip, TooltipContent, TooltipTrigger} from "@/components/ui/tooltip.tsx";
import {Info} from "lucide-react";
import {Input} from "@/components/ui/input.tsx";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue" | "onChange"> & {
    label: string;
    tooltip?: string;
    value?: string;
    defaultValue?: string;
    onChange?: (event: {target: {value: string}}) => void;
};

export const FieldColorPicker = ({label, tooltip, value: controlledValue, defaultValue, onChange, ...props}: Props) => {
    const id = useId();
    const [internalValue, setInternalValue] = useState(String(defaultValue || "#000000"));
    const isControlled = controlledValue !== undefined;
    const value = String(isControlled ? controlledValue : internalValue);
    const [draftState, setDraftState] = useState({source: value, text: value});
    if (draftState.source !== value) setDraftState({source: value, text: value});
    const draft = draftState.text;
    const setDraft = (text: string) => setDraftState((current) => ({...current, text}));

    const emitColor = (color: string) => {
        if (!isControlled) setInternalValue(color);
        onChange?.({target: {value: color}});
    };

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        setDraft(e.target.value);
        emitColor(e.target.value);
    };

    const handleTextChange = (e: ChangeEvent<HTMLInputElement>) => {
        const next = e.target.value;
        setDraft(next);
        const normalized = next.trim().replace(/^#/, "");
        if (/^[\da-f]{6}$/i.test(normalized)) emitColor(`#${normalized.toUpperCase()}`);
        else if (/^[\da-f]{3}$/i.test(normalized)) emitColor(`#${normalized.split("").map((digit) => digit + digit).join("").toUpperCase()}`);
    };

    return (
        <Field>
            <FieldTitle className={"flex justify-between"}>
                <div>
                    {label}
                </div>
                {tooltip &&
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Info size={14}/>
                        </TooltipTrigger>
                        <TooltipContent side={"right"} align={"start"} className="text-wrap max-w-1/2">
                            <p>{tooltip}</p>
                        </TooltipContent>
                    </Tooltip>
                }
            </FieldTitle>
            <div className="flex items-center gap-2 mt-2">
                <label htmlFor={id} className="relative size-10 shrink-0 cursor-pointer overflow-hidden rounded-md border border-input shadow-sm" title={`Choose ${label.toLowerCase()}`}>
                    <input id={id} type="color" className="absolute -inset-2 size-14 cursor-pointer border-0 p-0" value={value} onChange={handleChange} aria-label={`Choose ${label.toLowerCase()}`} {...props}/>
                </label>
                <Input
                    id={`${id}-hex`}
                    type="text"
                    placeholder="#RRGGBB"
                    value={draft}
                    onChange={handleTextChange}
                    aria-label={`${label} hex value`}
                    spellCheck={false}
                />
            </div>
            <div className="mt-2 flex gap-1.5" aria-label={`${label} suggested colors`}>
                {["#101820", "#E8E4D9", "#506C64", "#8F5B46", "#6C78A6", "#FFFFFF"].map((color) => (
                    <button key={color} type="button" className="size-5 rounded-full border border-foreground/20 shadow-sm" style={{backgroundColor: color}} onClick={() => { setDraft(color); emitColor(color); }} aria-label={`${label}: ${color}`} title={color}/>
                ))}
            </div>
        </Field>
    )
}
