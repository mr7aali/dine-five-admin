import { useState, useRef, useEffect, useCallback } from 'react';
import { AdminLayout } from '../components/layout/AdminLayout';
import {
    FileText, Loader2, Save, Eye, EyeOff,
    Bold, Italic, Underline, Strikethrough,
    AlignLeft, AlignCenter, AlignRight, AlignJustify,
    List, ListOrdered, Link, Code,
    ChevronDown, CheckCircle2,
    AlertCircle, RotateCcw, Shield, UtensilsCrossed
} from 'lucide-react';
import {
    useGetLegalDocumentByKeyQuery,
    useUpdateLegalDocumentByKeyMutation,
    useGetFoodGuideQuery,
    useUpdateFoodGuideMutation
} from '@/redux/features/legal';
import { format } from 'date-fns';

// ─── Types ───────────────────────────────────────────────────────────────────
type DocumentKey = 'terms-and-conditions' | 'privacy-policy' | 'food-guide';

interface DocTab {
    key: DocumentKey;
    label: string;
    icon: React.ReactNode;
}

const TABS: DocTab[] = [
    { key: 'terms-and-conditions', label: 'Terms & Conditions', icon: <FileText className="h-4 w-4" /> },
    { key: 'privacy-policy', label: 'Privacy Policy', icon: <Shield className="h-4 w-4" /> },
    { key: 'food-guide', label: 'Food Creation Guide', icon: <UtensilsCrossed className="h-4 w-4" /> },
];

// ─── Toolbar Button ───────────────────────────────────────────────────────────
function ToolbarBtn({
    onClick, title, active, children
}: {
    onClick: () => void;
    title: string;
    active?: boolean;
    children: React.ReactNode;
}) {
    return (
        <button
            type="button"
            title={title}
            onMouseDown={(e) => { e.preventDefault(); onClick(); }}
            className={`h-8 w-8 flex items-center justify-center rounded-md text-sm transition-all duration-150
                ${active
                    ? 'bg-[#E4983A] text-white shadow-sm'
                    : 'text-gray-600 hover:bg-orange-50 hover:text-[#E4983A]'
                }`}
        >
            {children}
        </button>
    );
}

// ─── Toolbar Separator ────────────────────────────────────────────────────────
function Sep() {
    return <div className="w-px h-6 bg-gray-200 mx-1" />;
}

// ─── Rich Text Editor ─────────────────────────────────────────────────────────
function RichEditor({
    value,
    onChange,
}: {
    value: string;
    onChange: (html: string) => void;
}) {
    const editorRef = useRef<HTMLDivElement>(null);
    const [isPreview, setIsPreview] = useState(false);
    const [isHtmlMode, setIsHtmlMode] = useState(false);
    const [rawHtml, setRawHtml] = useState(value);

    // Sync content into editor when value changes externally (on tab switch)
    useEffect(() => {
        if (editorRef.current && !isHtmlMode) {
            if (editorRef.current.innerHTML !== value) {
                editorRef.current.innerHTML = value;
            }
        }
        setRawHtml(value);
    }, [value, isHtmlMode]);

    const exec = useCallback((command: string, val: string | undefined = undefined) => {
        document.execCommand(command, false, val);
        if (editorRef.current) {
            onChange(editorRef.current.innerHTML);
        }
        editorRef.current?.focus();
    }, [onChange]);

    const handleInput = () => {
        if (editorRef.current) {
            onChange(editorRef.current.innerHTML);
            setRawHtml(editorRef.current.innerHTML);
        }
    };

    const handleRawChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setRawHtml(e.target.value);
        onChange(e.target.value);
    };

    const switchToVisual = () => {
        setIsHtmlMode(false);
        setTimeout(() => {
            if (editorRef.current) {
                editorRef.current.innerHTML = rawHtml;
            }
        }, 0);
    };

    const insertHeading = (level: 1 | 2) => {
        exec('formatBlock', `h${level}`);
    };

    const insertLink = () => {
        const url = prompt('Enter URL:');
        if (url) exec('createLink', url);
    };

    return (
        <div className="border border-gray-200 rounded-xl overflow-hidden bg-white shadow-sm">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center gap-0.5 px-3 py-2 bg-gray-50 border-b border-gray-200">
                {/* Heading style select */}
                <div className="relative">
                    <select
                        onMouseDown={(e) => e.preventDefault()}
                        onChange={(e) => {
                            exec('formatBlock', e.target.value);
                            e.target.value = '';
                        }}
                        className="h-8 pl-2 pr-6 text-sm text-gray-700 bg-white border border-gray-200 rounded-md appearance-none cursor-pointer hover:border-[#E4983A] focus:outline-none focus:border-[#E4983A]"
                        defaultValue=""
                    >
                        <option value="" disabled>Style</option>
                        <option value="p">Paragraph</option>
                        <option value="h1">Heading 1</option>
                        <option value="h2">Heading 2</option>
                        <option value="h3">Heading 3</option>
                        <option value="blockquote">Blockquote</option>
                    </select>
                    <ChevronDown className="h-3 w-3 text-gray-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>

                <Sep />

                <ToolbarBtn onClick={() => exec('bold')} title="Bold"><Bold className="h-3.5 w-3.5" /></ToolbarBtn>
                <ToolbarBtn onClick={() => exec('italic')} title="Italic"><Italic className="h-3.5 w-3.5" /></ToolbarBtn>
                <ToolbarBtn onClick={() => exec('underline')} title="Underline"><Underline className="h-3.5 w-3.5" /></ToolbarBtn>
                <ToolbarBtn onClick={() => exec('strikeThrough')} title="Strikethrough"><Strikethrough className="h-3.5 w-3.5" /></ToolbarBtn>

                <Sep />

                <ToolbarBtn onClick={() => exec('justifyLeft')} title="Align Left"><AlignLeft className="h-3.5 w-3.5" /></ToolbarBtn>
                <ToolbarBtn onClick={() => exec('justifyCenter')} title="Align Center"><AlignCenter className="h-3.5 w-3.5" /></ToolbarBtn>
                <ToolbarBtn onClick={() => exec('justifyRight')} title="Align Right"><AlignRight className="h-3.5 w-3.5" /></ToolbarBtn>
                <ToolbarBtn onClick={() => exec('justifyFull')} title="Justify"><AlignJustify className="h-3.5 w-3.5" /></ToolbarBtn>

                <Sep />

                <ToolbarBtn onClick={() => exec('insertUnorderedList')} title="Bullet List"><List className="h-3.5 w-3.5" /></ToolbarBtn>
                <ToolbarBtn onClick={() => exec('insertOrderedList')} title="Numbered List"><ListOrdered className="h-3.5 w-3.5" /></ToolbarBtn>

                <Sep />

                <ToolbarBtn onClick={insertLink} title="Insert Link"><Link className="h-3.5 w-3.5" /></ToolbarBtn>
                <ToolbarBtn onClick={() => exec('formatBlock', 'pre')} title="Code Block"><Code className="h-3.5 w-3.5" /></ToolbarBtn>

                <Sep />

                <ToolbarBtn onClick={() => exec('undo')} title="Undo"><RotateCcw className="h-3.5 w-3.5" /></ToolbarBtn>

                {/* Right side buttons */}
                <div className="ml-auto flex items-center gap-1">
                    <button
                        type="button"
                        onClick={isHtmlMode ? switchToVisual : () => setIsHtmlMode(true)}
                        className={`flex items-center gap-1.5 h-8 px-3 text-xs font-medium rounded-md border transition-all
                            ${isHtmlMode
                                ? 'bg-[#E4983A] text-white border-[#E4983A]'
                                : 'bg-white text-gray-600 border-gray-200 hover:border-[#E4983A] hover:text-[#E4983A]'
                            }`}
                    >
                        <Code className="h-3 w-3" />
                        {isHtmlMode ? 'Visual' : 'HTML'}
                    </button>
                    <button
                        type="button"
                        onClick={() => setIsPreview(!isPreview)}
                        className={`flex items-center gap-1.5 h-8 px-3 text-xs font-medium rounded-md border transition-all
                            ${isPreview
                                ? 'bg-[#E4983A] text-white border-[#E4983A]'
                                : 'bg-white text-gray-600 border-gray-200 hover:border-[#E4983A] hover:text-[#E4983A]'
                            }`}
                    >
                        {isPreview ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                        {isPreview ? 'Edit' : 'Preview'}
                    </button>
                </div>
            </div>

            {/* Editor Area */}
            <div className="min-h-[520px] relative">
                {isPreview ? (
                    /* Preview Mode */
                    <div
                        className="p-6 prose prose-sm max-w-none min-h-[520px] overflow-y-auto legal-preview"
                        dangerouslySetInnerHTML={{ __html: rawHtml }}
                    />
                ) : isHtmlMode ? (
                    /* Raw HTML Mode */
                    <textarea
                        value={rawHtml}
                        onChange={handleRawChange}
                        className="w-full h-[520px] p-4 font-mono text-sm text-gray-800 bg-gray-950 text-green-400 resize-none outline-none"
                        spellCheck={false}
                        placeholder="<p>Enter HTML here...</p>"
                    />
                ) : (
                    /* WYSIWYG Mode */
                    <div
                        ref={editorRef}
                        contentEditable
                        suppressContentEditableWarning
                        onInput={handleInput}
                        className="p-6 min-h-[520px] outline-none text-gray-800 legal-editor overflow-y-auto"
                        style={{ lineHeight: '1.8' }}
                    />
                )}
            </div>
        </div>
    );
}

// ─── Document Panel ───────────────────────────────────────────────────────────
function DocumentPanel({ docKey }: { docKey: DocumentKey }) {
    const isFoodGuide = docKey === 'food-guide';

    const { data: legalResponse, isLoading: legalLoading, error: legalError } = useGetLegalDocumentByKeyQuery(docKey, { skip: isFoodGuide });
    const { data: foodGuideResponse, isLoading: fgLoading, error: fgError } = useGetFoodGuideQuery(undefined, { skip: !isFoodGuide });

    const [updateLegalDoc, { isLoading: isSavingLegal }] = useUpdateLegalDocumentByKeyMutation();
    const [updateFoodGuide, { isLoading: isSavingFg }] = useUpdateFoodGuideMutation();

    const isLoading = isFoodGuide ? fgLoading : legalLoading;
    const error = isFoodGuide ? fgError : legalError;
    const isSaving = isFoodGuide ? isSavingFg : isSavingLegal;

    // Normalize data
    const rawData = isFoodGuide ? foodGuideResponse?.data : legalResponse?.data;
    
    // For food guide, if it's not created yet, data might be undefined or empty, we should still allow creating it
    const docData = rawData ? {
        content: rawData.content || '',
        Status: isFoodGuide ? (rawData.status === 'published' ? 'Active' : 'Draft') : rawData.Status,
        LastUpdated: isFoodGuide ? rawData.updatedAt : rawData.LastUpdated
    } : { content: '', Status: 'Unknown', LastUpdated: null };

    const [content, setContent] = useState('');
    const [isDirty, setIsDirty] = useState(false);
    const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');

    // Load content from API response
    useEffect(() => {
        if (docData?.content !== undefined) {
            setContent(docData.content);
            setIsDirty(false);
        }
    }, [docData?.content, docKey]);

    const handleChange = (html: string) => {
        setContent(html);
        setIsDirty(true);
        setSaveStatus('idle');
    };

    const handleSave = async () => {
        try {
            if (isFoodGuide) {
                await updateFoodGuide({ 
                    title: "How Provider Should Create Food", // Default title if not present
                    content,
                    status: "published" // Always publish for now
                }).unwrap();
            } else {
                await updateLegalDoc({ key: docKey, content }).unwrap();
            }
            setIsDirty(false);
            setSaveStatus('success');
            setTimeout(() => setSaveStatus('idle'), 3000);
        } catch (err) {
            console.error('Save failed:', err);
            setSaveStatus('error');
            setTimeout(() => setSaveStatus('idle'), 4000);
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="flex flex-col items-center gap-3">
                    <Loader2 className="h-8 w-8 text-[#E4983A] animate-spin" />
                    <p className="text-sm text-gray-500">Loading document...</p>
                </div>
            </div>
        );
    }

    if (error && (error as any)?.status !== 404) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="flex flex-col items-center gap-3 text-center">
                    <div className="h-12 w-12 bg-red-50 rounded-full flex items-center justify-center">
                        <AlertCircle className="h-6 w-6 text-red-500" />
                    </div>
                    <p className="text-sm text-gray-600">Failed to load document.</p>
                    <p className="text-xs text-gray-400">{(error as any)?.data?.message || 'Server error'}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {/* Doc Info Bar */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold
                            ${docData?.Status === 'Active'
                                ? 'bg-green-100 text-green-700'
                                : 'bg-gray-100 text-gray-600'
                            }`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${docData?.Status === 'Active' ? 'bg-green-500' : 'bg-gray-400'}`} />
                            {docData?.Status || 'Unknown'}
                        </span>
                    </div>
                    {docData?.LastUpdated && (
                        <span className="text-xs text-gray-400">
                            Last updated: <span className="text-gray-600 font-medium">
                                {format(new Date(docData.LastUpdated), 'MMM dd, yyyy • HH:mm')}
                            </span>
                        </span>
                    )}
                </div>

                {/* Save Button */}
                <div className="flex items-center gap-3">
                    {saveStatus === 'success' && (
                        <span className="flex items-center gap-1.5 text-xs text-green-600 font-medium animate-in fade-in duration-300">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Saved successfully
                        </span>
                    )}
                    {saveStatus === 'error' && (
                        <span className="flex items-center gap-1.5 text-xs text-red-500 font-medium animate-in fade-in duration-300">
                            <AlertCircle className="h-3.5 w-3.5" />
                            Save failed
                        </span>
                    )}
                    {isDirty && saveStatus === 'idle' && (
                        <span className="text-xs text-orange-500 font-medium">Unsaved changes</span>
                    )}
                    <button
                        onClick={handleSave}
                        disabled={isSaving || !isDirty}
                        className={`flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold transition-all duration-200 shadow-sm
                            ${isDirty && !isSaving
                                ? 'bg-[#E4983A] hover:bg-[#d4882a] text-white hover:shadow-md active:scale-95'
                                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                            }`}
                    >
                        {isSaving
                            ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving...</>
                            : <><Save className="h-4 w-4" /> Save Changes</>
                        }
                    </button>
                </div>
            </div>

            {/* Rich Editor */}
            <RichEditor value={content} onChange={handleChange} />
        </div>
    );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export function LegalDocuments() {
    const [activeTab, setActiveTab] = useState<DocumentKey>('terms-and-conditions');

    return (
        <AdminLayout>
            <style>{`
                .legal-editor h1 { font-size: 1.75rem; font-weight: 700; margin: 1rem 0 0.5rem; color: #111; }
                .legal-editor h2 { font-size: 1.35rem; font-weight: 700; margin: 1rem 0 0.5rem; color: #222; }
                .legal-editor h3 { font-size: 1.1rem; font-weight: 600; margin: 0.75rem 0 0.4rem; color: #333; }
                .legal-editor p  { margin: 0.5rem 0; color: #374151; }
                .legal-editor ul { list-style: disc; padding-left: 1.5rem; margin: 0.5rem 0; color: #374151; }
                .legal-editor ol { list-style: decimal; padding-left: 1.5rem; margin: 0.5rem 0; color: #374151; }
                .legal-editor li { margin: 0.25rem 0; }
                .legal-editor a  { color: #E4983A; text-decoration: underline; }
                .legal-editor hr { border: none; border-top: 1px solid #e5e7eb; margin: 1.25rem 0; }
                .legal-editor blockquote { border-left: 3px solid #E4983A; padding-left: 1rem; color: #6b7280; margin: 0.75rem 0; }
                .legal-editor pre { background: #f3f4f6; padding: 1rem; border-radius: 0.5rem; font-family: monospace; font-size: 0.85rem; overflow-x: auto; }
                .legal-editor strong { font-weight: 700; }
                .legal-editor em { font-style: italic; }

                .legal-preview h1 { font-size: 1.75rem; font-weight: 700; margin: 1rem 0 0.5rem; color: #111; }
                .legal-preview h2 { font-size: 1.35rem; font-weight: 700; margin: 1rem 0 0.5rem; color: #222; }
                .legal-preview h3 { font-size: 1.1rem; font-weight: 600; margin: 0.75rem 0 0.4rem; color: #333; }
                .legal-preview p  { margin: 0.5rem 0; color: #374151; }
                .legal-preview ul { list-style: disc; padding-left: 1.5rem; margin: 0.5rem 0; color: #374151; }
                .legal-preview ol { list-style: decimal; padding-left: 1.5rem; margin: 0.5rem 0; color: #374151; }
                .legal-preview li { margin: 0.25rem 0; }
                .legal-preview a  { color: #E4983A; text-decoration: underline; }
                .legal-preview hr { border: none; border-top: 1px solid #e5e7eb; margin: 1.25rem 0; }
                .legal-preview blockquote { border-left: 3px solid #E4983A; padding-left: 1rem; color: #6b7280; margin: 0.75rem 0; }
                .legal-preview pre { background: #f3f4f6; padding: 1rem; border-radius: 0.5rem; font-family: monospace; font-size: 0.85rem; overflow-x: auto; }
                .legal-preview strong { font-weight: 700; }
                .legal-preview em { font-style: italic; }
            `}</style>

            <div className="space-y-6 animate-in fade-in duration-500">
                {/* Page Header */}
                <div className="flex items-start justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Legal Documents</h1>
                        <p className="text-gray-500 text-sm mt-1">Manage and edit your platform's legal policies</p>
                    </div>
                </div>

                {/* Tab Card */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    {/* Tabs Row */}
                    <div className="flex items-center border-b border-gray-100 px-6 pt-4 gap-2">
                        {TABS.map((tab) => (
                            <button
                                key={tab.key}
                                onClick={() => setActiveTab(tab.key)}
                                className={`flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-t-xl transition-all duration-200 relative
                                    ${activeTab === tab.key
                                        ? 'text-[#E4983A] bg-orange-50'
                                        : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                                    }`}
                            >
                                {tab.icon}
                                {tab.label}
                                {activeTab === tab.key && (
                                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#E4983A] rounded-t-full" />
                                )}
                            </button>
                        ))}
                    </div>

                    {/* Panel Content */}
                    <div className="p-6">
                        <DocumentPanel key={activeTab} docKey={activeTab} />
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
