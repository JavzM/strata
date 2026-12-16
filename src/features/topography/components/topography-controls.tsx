import {FieldSlider} from "@/components/fields/field-slider.tsx";
import {FieldColorPicker} from "@/components/fields/field-color-picker.tsx";
import {FieldSelect} from "@/components/fields/field-select.tsx";
import {SidebarGroup, SidebarGroupContent, SidebarGroupLabel} from "@/components/ui/sidebar.tsx";
import {FieldSeparator} from "@/components/ui/field.tsx";
import {RESOLUTIONS} from "@/features/topography/types/resolution.ts";
import type {Configuration} from "@/features/topography/types/configuration.ts";
import {Button} from "@/components/ui/button.tsx";
import {ChevronDown, Download, Dices, FileCode2, Image} from "lucide-react";
import {Spinner} from "@/components/ui/spinner.tsx";
import {FieldInput} from "@/components/fields/field-input.tsx";
import {useState} from "react";
import {WALLPAPER_PRESETS} from "@/features/topography/types/configuration.ts";
import {useLocale} from "@/providers/locale-provider.tsx";
import type {DownloadFormat} from "@/features/topography/types/export.ts";
import {DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger} from "@/components/ui/dropdown-menu.tsx";

interface Props {
    config: Configuration;
    onConfigChange: (newConfig: Configuration) => void;
    onRandomize: () => void;
    onDownload: (format: DownloadFormat) => void;
    isGenerating: boolean;
}

const TopographyControls = (
    {
        config,
        onConfigChange,
        onRandomize,
        onDownload,
        isGenerating
    }: Props) => {
    const updateConfig = <K extends keyof Configuration>(key: K, value: Configuration[K]) => {
        onConfigChange({...config, [key]: value});
    };
    const {t} = useLocale();
    const [selectedPreset, setSelectedPreset] = useState("");

    const [seedDraft, setSeedDraft] = useState(String(config.seed));
    const [prevSeed, setPrevSeed] = useState(config.seed);

    if (config.seed !== prevSeed) {
        setPrevSeed(config.seed);
        setSeedDraft(String(config.seed));
    }

    const commitSeed = () => {
        const parsed = parseInt(seedDraft, 10);
        if (!isNaN(parsed)) {
            updateConfig('seed', parsed);
        } else {
            setSeedDraft(String(config.seed));
        }
    };

    return (
        <SidebarGroup>
            <SidebarGroupLabel className={"p-0 my-4"}>{t("Customization controls")}</SidebarGroupLabel>
            <SidebarGroupContent>
                <div className="flex flex-col gap-3">
                    <Button
                        disabled={isGenerating}
                        onClick={onRandomize}
                    >
                        {isGenerating ? <Spinner/> :
                            <>
                                <Dices/> {t("Randomize")}
                            </>
                        }
                    </Button>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="secondary" className="w-full justify-between" disabled={isGenerating}><span className="flex items-center gap-2"><Download className="size-4"/>{t("Download")}</span><ChevronDown className="size-4"/></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start" className="w-(--radix-dropdown-menu-trigger-width)">
                            <DropdownMenuItem onSelect={() => onDownload("png")}><Image/>{t("PNG image")}</DropdownMenuItem>
                            <DropdownMenuItem onSelect={() => onDownload("jpeg")}><Image/>{t("JPEG image")}</DropdownMenuItem>
                            <DropdownMenuItem onSelect={() => onDownload("svg")}><FileCode2/>{t("SVG vector")}</DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                    <details open className="group rounded-lg border px-3">
                        <summary className="flex list-none cursor-pointer items-center justify-between rounded-md py-3 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">{t("Canvas")}<ChevronDown className="size-4 text-muted-foreground transition-transform group-open:rotate-180"/></summary>
                        <div className="flex flex-col gap-4 pb-4">
                    <FieldSelect
                        label={t("Starting preset")}
                        value={selectedPreset}
                        placeholder={t("Choose a preset")}
                        options={WALLPAPER_PRESETS.map(({id, name}) => ({value: id, label: t(name)}))}
                        onValueChange={(id) => {
                            const preset = WALLPAPER_PRESETS.find((item) => item.id === id);
                            if (preset) {
                                setSelectedPreset(id);
                                onConfigChange({...config, ...preset.config});
                            }
                        }}
                    />
                    <FieldSeparator/>
                    <FieldSelect
                        defaultValue={`${config.resolution.width}x${config.resolution.height}`}
                        value={`${config.resolution.width}x${config.resolution.height}`}
                        onValueChange={(value) => {
                            const res = RESOLUTIONS.flatMap(g => g.options).find(r => `${r.width}x${r.height}` === value);
                            if (res) updateConfig('resolution', res);
                        }}
                        label={t("Resolution")}
                        placeholder={t("Select resolution")}
                        options={RESOLUTIONS.map((group) => ({
                            label: t(group.label),
                            options: group.options.map((res) => ({
                                value: `${res.width}x${res.height}`,
                                label: t(res.label),
                            }))
                        }))}
                    />
                    <FieldSeparator/>
                    <FieldColorPicker
                        value={config.bgColor}
                        onChange={(e) => updateConfig('bgColor', e.target.value)}
                        label={t("Background Color")}
                        defaultValue={"#ffffff"}
                    />
                    <FieldColorPicker
                        value={config.strokeColor}
                        onChange={(e) => updateConfig('strokeColor', e.target.value)}
                        label={t("Line Color")}
                        defaultValue={"#000000"}
                    />
                        </div>
                    </details>
                    <details className="group rounded-lg border px-3">
                        <summary className="flex list-none cursor-pointer items-center justify-between rounded-md py-3 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">{t("Terrain")}<ChevronDown className="size-4 text-muted-foreground transition-transform group-open:rotate-180"/></summary>
                        <div className="flex flex-col gap-7 pb-4">

                        <FieldSlider
                            label={t("Scale")}
                            tooltip={t("Controls the zoom level of the noise field. Higher values look more 'zoomed in'")}
                            min={"0.001"}
                            max={"0.01"}
                            step={"0.0005"}
                            value={config.scale}
                            valueDisplay={config.scale.toFixed(4)}
                            onChange={(e) => updateConfig('scale', Number(e.target.value))}
                        />
                        <FieldSlider
                            label={t("Step")}
                            tooltip={t("Sets the vertical distance between contour lines. Lower values create a denser, more detailed map.")}
                            min={"0.05"}
                            max={"0.5"}
                            step={"0.01"}
                            value={config.step}
                            valueDisplay={config.step.toFixed(2)}
                            onChange={(e) => updateConfig('step', Number(e.target.value))}
                        />
                        <FieldSlider
                            label={t("Roughness")}
                            tooltip={t("Determines the terrain's ruggedness. Higher values create more chaotic and jagged mountain ranges.")}
                            min={"0.1"}
                            max={"0.9"}
                            step={"0.05"}
                            valueDisplay={config.roughness.toFixed(2)}
                            value={config.roughness}
                            onChange={(e) => updateConfig('roughness', Number(e.target.value))}
                        />
                        <FieldSlider
                            label={t("Detail")}
                            tooltip={t("Controls the number of noise layers. More octaves add finer details, creating more complex terrain.")}
                            min={"1"}
                            max={"8"}
                            step={"1"}
                            valueDisplay={config.octaves}
                            value={config.octaves}
                            onChange={(e) => updateConfig('octaves', Number(e.target.value))}
                        />
                        </div>
                    </details>
                    <details open className="group rounded-lg border px-3">
                        <summary className="flex list-none cursor-pointer items-center justify-between rounded-md py-3 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">{t("Contour style")}<ChevronDown className="size-4 text-muted-foreground transition-transform group-open:rotate-180"/></summary>
                        <div className="flex flex-col gap-7 pb-4">
                        <FieldSlider
                            label={t("Line Width")}
                            tooltip={t("Adjusts the thickness of minor contour lines.")}
                            min={"0.5"}
                            max={"5"}
                            step={"0.5"}
                            valueDisplay={`${config.lineWidth}px`}
                            value={config.lineWidth}
                            onChange={(e) => updateConfig('lineWidth', Number(e.target.value))}
                        />
                        <FieldSlider
                            label={t("Major Line Width")}
                            tooltip={t("Adjusts the thickness of emphasized contours.")}
                            min={"0.5"} max={"6"} step={"0.5"}
                            valueDisplay={`${config.majorLineWidth}px`} value={config.majorLineWidth}
                            onChange={(e) => updateConfig('majorLineWidth', Number(e.target.value))}
                        />
                        <FieldSlider
                            label={t("Major Contour Interval")}
                            tooltip={t("Sets how many contour lines appear between emphasized contours.")}
                            min={"2"} max={"10"} step={"1"}
                            valueDisplay={config.majorInterval} value={config.majorInterval}
                            onChange={(e) => updateConfig('majorInterval', Number(e.target.value))}
                        />
                        <FieldSelect
                            label={t("Minor contour style")}
                            value={config.minorLineStyle}
                            options={[{value:"solid",label:t("Solid")},{value:"dotted",label:t("Dotted")},{value:"dashed",label:t("Dashed")}]}
                            onValueChange={(value) => {
                                if (value === "solid" || value === "dotted" || value === "dashed") updateConfig('minorLineStyle', value);
                            }}
                        />
                        <FieldSelect
                            label={t("Major contour style")}
                            value={config.majorLineStyle}
                            options={[{value:"solid",label:t("Solid")},{value:"dotted",label:t("Dotted")},{value:"dashed",label:t("Dashed")}]}
                            onValueChange={(value) => {
                                if (value === "solid" || value === "dotted" || value === "dashed") updateConfig('majorLineStyle', value);
                            }}
                        />
                        <FieldSlider
                            label={t("Depth")}
                            tooltip={t("Adds subtle contrast between minor and emphasized contours.")}
                            min={"0"} max={"100"} step={"5"}
                            valueDisplay={`${config.depth}%`} value={config.depth}
                            onChange={(e) => updateConfig('depth', Number(e.target.value))}
                        />
                        </div>
                    </details>
                    <details className="group rounded-lg border px-3">
                        <summary className="flex list-none cursor-pointer items-center justify-between rounded-md py-3 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">{t("Seed")}<ChevronDown className="size-4 text-muted-foreground transition-transform group-open:rotate-180"/></summary>
                        <div className="pb-4">
                    <FieldInput
                        label={t("Seed")}
                        tooltip={t("Deterministic seed for terrain generation. The same seed always produces the same result.")}
                        value={seedDraft}
                        onChange={(e) => setSeedDraft(e.target.value)}
                        onBlur={commitSeed}
                        onKeyDown={(e) => e.key === 'Enter' && commitSeed()}
                        placeholder={"e.g. 372847561"}
                    />
                        </div>
                    </details>
                </div>
            </SidebarGroupContent>
        </SidebarGroup>
    )
}

export default TopographyControls
