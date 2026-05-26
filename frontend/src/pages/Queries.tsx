import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { fetchMyFarmerQueries, createFarmerQuery, updateFarmerQuery, uploadQueryImage } from "@/services/farmerQueryService";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/hooks/useLanguage";
import { useVoiceAssistant } from "@/hooks/useVoiceAssistant";
import { diagnoseCropImage, DiagnosisResult } from "@/services/cropDiagnosisService";
import { getTransparencyData } from "@/services/aiTransparencyService";
import { ChatMessage } from "@/services/aiAdvisorService";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Progress } from "@/components/ui/progress";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import ReactMarkdown from "react-markdown";
import ExpertResponseWidget from "@/components/ExpertResponseWidget";
import {
  Send, MessageSquare, Clock, CheckCircle,
  Camera, Mic, MicOff, Bot, User, Loader2, Plus,
  PanelLeftClose, PanelLeftOpen, Home, Bell, ShoppingCart, FileText, Cloud,
  Volume2, VolumeX, Leaf, Shield, Info, Database
} from "lucide-react";

interface ConversationMessage {
  type: "user" | "bot";
  message: string;
  time: string;
  imageUrl?: string;
}

interface Conversation {
  id: string;
  title: string;
  date: string;
  messages: ConversationMessage[];
}

const Queries = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const { t, language: appLanguage } = useLanguage();
  const { isListening, isSupported, isSpeaking, transcript, startListening, stopListening, speakText, stopSpeaking } = useVoiceAssistant();
  const [newQuery, setNewQuery] = useState("");
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [currentMessages, setCurrentMessages] = useState<ConversationMessage[]>([]);
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [diagnosing, setDiagnosing] = useState(false);
  const [diagnosis, setDiagnosis] = useState<DiagnosisResult | null>(null);
  const [aiThinking, setAiThinking] = useState(false);
  const [ttsLang, setTtsLang] = useState("en-IN");
  const [translatingMsgId, setTranslatingMsgId] = useState<number | null>(null);
  const [speakingIndex, setSpeakingIndex] = useState<number | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const location = useLocation();

  useEffect(() => {
    if (!isSpeaking) setSpeakingIndex(null);
  }, [isSpeaking]);

  useEffect(() => {
    if (transcript) setNewQuery(transcript);
  }, [transcript]);

  useEffect(() => {
    if (user) fetchConversations();
  }, [user]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [currentMessages, aiThinking]);

  const fetchConversations = async () => {
    try {
      const data = await fetchMyFarmerQueries();

      // Group by conversation_id
      const convMap = new Map<string, { rows: any[] }>();
      for (const row of data || []) {
        const convId = (row as any).conversation_id || row.id;
        if (!convMap.has(convId)) convMap.set(convId, { rows: [] });
        convMap.get(convId)!.rows.push(row);
      }

      const convList: Conversation[] = [];
      convMap.forEach((val, convId) => {
        // Sort rows chronologically (oldest first) so chat flows from top to bottom
        val.rows.sort((a, b) => new Date(a.createdAt || a.created_at).getTime() - new Date(b.createdAt || b.created_at).getTime());

        const msgs: ConversationMessage[] = [];
        for (const row of val.rows) {
          msgs.push({ type: "user", message: row.query_text, time: new Date(row.createdAt || row.created_at).toLocaleString(), imageUrl: row.image_url });
          if (row.response) {
            msgs.push({ type: "bot", message: row.response, time: new Date(row.updatedAt || row.updated_at || row.createdAt || row.created_at).toLocaleString() });
          }
        }
        const firstRow = val.rows[0]; // oldest row for title
        convList.push({
          id: convId,
          title: firstRow.query_text.substring(0, 60),
          date: new Date(firstRow.createdAt || firstRow.created_at).toLocaleDateString(),
          messages: msgs,
        });
      });

      // Sort by most recent first
      convList.sort((a, b) => {
        const aLast = convMap.get(a.id)!.rows[convMap.get(a.id)!.rows.length - 1];
        const bLast = convMap.get(b.id)!.rows[convMap.get(b.id)!.rows.length - 1];
        const aTime = aLast.createdAt || aLast.created_at;
        const bTime = bLast.createdAt || bLast.created_at;
        return new Date(bTime).getTime() - new Date(aTime).getTime();
      });

      setConversations(convList);

      // If we have an active conversation, update its messages
      if (currentConversationId) {
        const active = convList.find(c => c.id === currentConversationId);
        if (active) setCurrentMessages(active.messages);
      }
    } catch (error) {
      console.error("Error fetching queries:", error);
      toast({ title: t("common.error"), description: "Failed to load queries", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleSpeak = async (text: string, msgIndex: number) => {
    if (isSpeaking) {
      if (speakingIndex === msgIndex) {
        // If clicking the same message that's currently speaking, stop it
        stopSpeaking();
        return;
      } else {
        // Stop current speech before starting new one
        stopSpeaking();
      }
    }
    
    setSpeakingIndex(msgIndex);
    const langPrefix = ttsLang.split('-')[0]; // "en", "hi", "pa"
    
    if (langPrefix === "en") {
       speakText(text, ttsLang);
       return;
    }
    
    try {
      setTranslatingMsgId(msgIndex);
      // Clean markdown BEFORE translating to avoid breaking translator
      const cleanText = text.replace(/[*#_`]/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').trim();
      const res = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${langPrefix}&dt=t&q=${encodeURIComponent(cleanText)}`);
      const data = await res.json();
      let translatedText = "";
      data[0].forEach((item: any) => {
        translatedText += item[0];
      });
      speakText(translatedText, ttsLang);
    } catch (e) {
      console.error("Translation failed", e);
      speakText(text, ttsLang); // fallback
    } finally {
      setTranslatingMsgId(null);
    }
  };

  const handleSelectConversation = (convId: string) => {
    if (activeConversationId === convId) {
      setActiveConversationId(null);
      setCurrentConversationId(null);
      setCurrentMessages([]);
    } else {
      setActiveConversationId(convId);
      setCurrentConversationId(convId);
      const conv = conversations.find(c => c.id === convId);
      setCurrentMessages(conv?.messages || []);
    }
  };

  const handleNewChat = () => {
    setActiveConversationId(null);
    setCurrentConversationId(null);
    setCurrentMessages([]);
    setNewQuery("");
    setDiagnosis(null);
    setSelectedImage(null);
    setImagePreview(null);
  };

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
      setDiagnosing(true);
      try {
        const result = await diagnoseCropImage(file);
        setDiagnosis(result);
      } catch {
        console.error("Diagnosis failed");
      } finally {
        setDiagnosing(false);
      }
    }
  };

  const uploadImage = async (): Promise<string | null> => {
    if (!selectedImage || !user) return null;
    setUploading(true);
    try {
      const publicUrl = await uploadQueryImage(selectedImage);
      return `http://localhost:5000${publicUrl}`; // Provide absolute url if using local storage
    } catch (error) {
      console.error("Error uploading image:", error);
      return null;
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuery.trim() || !user) return;

    const formatDiagnosisText = (text: any) => {
      const str = typeof text === 'string' ? text : (Array.isArray(text) ? text.join('. ') : String(text || ""));
      return str.split('.').filter(s => s.trim().length > 0).map(s => `  • ${s.trim()}.`).join('\n');
    };

    const queryText = diagnosis
      ? `${newQuery}\n\n[Crop Diagnosis: ${diagnosis.diseaseName} (${diagnosis.confidence}% confidence)]\n\nTreatment:\n${formatDiagnosisText(diagnosis.treatment)}\n\nPrevention:\n${formatDiagnosisText(diagnosis.prevention)}`
      : newQuery;

    setSubmitting(true);
    setAiThinking(true);

    // Add user message to UI immediately
    const userMsg: ConversationMessage = {
      type: "user",
      message: queryText,
      time: new Date().toLocaleString(),
    };
    setCurrentMessages(prev => [...prev, userMsg]);

    const submittedQuery = newQuery;
    setNewQuery("");
    setSelectedImage(null);
    setImagePreview(null);
    setDiagnosis(null);

    try {
      let imageUrl: string | null = null;
      if (selectedImage) imageUrl = await uploadImage();

      // Build history from current messages for AI context
      const history: ChatMessage[] = [];
      for (let i = 0; i < currentMessages.length; i++) {
        const msg = currentMessages[i];
        if (msg.type === "user") {
          const nextMsg = currentMessages[i + 1];
          history.push({
            question: msg.message,
            answer: nextMsg?.type === "bot" ? nextMsg.message : "",
            timestamp: msg.time,
          });
        }
      }

      // Determine conversation_id
      const convId = currentConversationId || crypto.randomUUID();

      // Insert query into backend. The backend will automatically fetch the AI response via Ollama or Gemini.
      const insertedRow = await createFarmerQuery({
        query_text: queryText,
        query_type: diagnosis ? "Crop Disease" : "General",
        image_url: imageUrl,
        conversation_id: convId,
        history: history
      });

      // If this is a new conversation, set the current conversation id
      if (!currentConversationId) {
        setCurrentConversationId(convId);
        setActiveConversationId(convId);
      }

      // Extract the AI response directly from the created query document
      const aiResponse = insertedRow.response || "Sorry, no response could be generated.";

      // Add bot response to UI
      const botMsg: ConversationMessage = {
        type: "bot",
        message: aiResponse,
        time: new Date().toLocaleString(),
      };
      setCurrentMessages(prev => [...prev, botMsg]);

      // Refresh sidebar
      await fetchConversations();

      toast({ title: t("common.success"), description: t("queries.responseReady") });
    } catch (error) {
      console.error("Error submitting query:", error);
      toast({ title: t("common.error"), description: "Failed to submit query", variant: "destructive" });
      // Remove the optimistic user message
      setCurrentMessages(prev => prev.slice(0, -1));
    } finally {
      setSubmitting(false);
      setAiThinking(false);
    }
  };

  const handleVoiceToggle = () => {
    if (!isSupported) {
      toast({ title: t("common.error"), description: t("queries.voiceNotSupported"), variant: "destructive" });
      return;
    }
    if (isListening) stopListening();
    else startListening();
  };

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background -m-6">
      {/* Left Sidebar */}
      {sidebarOpen && (
        <div className="hidden lg:flex flex-col w-64 bg-card border-r border-border shrink-0">
          <div className="flex items-center justify-between p-4 border-b border-border">
            <h2 className="font-semibold text-foreground text-sm">{t("queries.title")}</h2>
            <div className="flex items-center gap-1">
              
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setSidebarOpen(false)}>
                <PanelLeftClose className="h-4 w-4" />
              </Button>
            </div>
          </div>
   
          <div className="p-3">
            <p className="text-xs font-medium text-muted-foreground mb-2 px-1">{t("queries.yourQuestions")}</p>
          </div>
          <div className="flex-1 overflow-y-auto px-3 space-y-1">
            {conversations.map((conv) => (
              <button key={conv.id} onClick={() => handleSelectConversation(conv.id)} className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition-colors ${activeConversationId === conv.id ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"}`}>
                <p className="line-clamp-1 font-medium">{conv.title}</p>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="default" className="text-[10px] px-1.5 py-0">
                    <MessageSquare className="h-2.5 w-2.5 mr-0.5" />
                    {Math.ceil(conv.messages.length / 2)} msgs
                  </Badge>
                  <span className="text-[10px] text-muted-foreground">{conv.date}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="flex items-center gap-2 p-3 border-b border-border shrink-0">
          {!sidebarOpen && (
            <Button variant="ghost" size="icon" className="h-8 w-8 hidden lg:flex" onClick={() => setSidebarOpen(true)}>
              <PanelLeftOpen className="h-4 w-4" />
            </Button>
          )}
          <div className="flex items-center gap-2 flex-1">
            <MessageSquare className="h-5 w-5 text-primary" />
            <h1 className="text-base font-semibold text-foreground">
              {currentConversationId
                ? (conversations.find(c => c.id === currentConversationId)?.title || t("queries.title"))
                : t("queries.title")}
            </h1>
          </div>
          <Button variant="outline" size="sm" className="h-8 text-xs" onClick={handleNewChat}>
            <Plus className="h-3 w-3 mr-1" /> New Chat
          </Button>
        </div>

        {/* Chat messages */}
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-3xl mx-auto px-4 py-6">
            {currentMessages.length > 0 ? (
              <div className="space-y-6">
                {currentMessages.map((msg, index) => (
                  <div key={index} className={`flex gap-3 ${msg.type === "user" ? "justify-end" : "justify-start"}`}>
                    <div className={`flex gap-3 max-w-[85%] ${msg.type === "user" ? "flex-row-reverse" : "flex-row"}`}>
                      <Avatar className="h-8 w-8 shrink-0 mt-1">
                        <AvatarFallback className={msg.type === "user" ? "bg-primary text-primary-foreground" : "bg-muted"}>
                          {msg.type === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className={`rounded-2xl px-4 py-3 ${msg.type === "user" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"}`}>
                          {msg.type === "bot" ? (
                            <div className="text-sm leading-relaxed prose prose-sm dark:prose-invert max-w-none [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
                              <ReactMarkdown>{msg.message}</ReactMarkdown>
                            </div>
                          ) : (
                            <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.message}</p>
                          )}
                          <span className="text-[10px] opacity-60 mt-1.5 block">{msg.time}</span>
                        </div>
                        {msg.type === "bot" && (
                          <>
                            <div className="flex items-center gap-2 mt-1">
                              <Button variant="ghost" size="sm" className="h-7 text-xs text-muted-foreground" onClick={() => handleSpeak(msg.message, index)} disabled={translatingMsgId === index}>
                                {translatingMsgId === index ? <Loader2 className="h-3 w-3 mr-1 animate-spin" /> : (isSpeaking && speakingIndex === index ? <VolumeX className="h-3 w-3 mr-1" /> : <Volume2 className="h-3 w-3 mr-1" />)}
                                {translatingMsgId === index ? "Translating..." : (isSpeaking && speakingIndex === index ? t("queries.stopSpeaking") : t("queries.speakResponse"))}
                              </Button>
                              <Select value={ttsLang} onValueChange={setTtsLang}>
                                <SelectTrigger className="h-7 w-[100px] text-[10px] bg-transparent border-muted">
                                  <SelectValue placeholder="Language" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="en-IN">English</SelectItem>
                                  <SelectItem value="hi-IN">Hindi</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            {(() => {
                              const transparency = getTransparencyData(msg.message);
                              const reliabilityColor = transparency.reliabilityLevel === "High" ? ("default" as const) : transparency.reliabilityLevel === "Moderate" ? ("secondary" as const) : ("outline" as const);
                              return (
                                <Accordion type="single" collapsible className="mt-2">
                                  <AccordionItem value="insights" className="border rounded-lg px-3">
                                    <AccordionTrigger className="py-2 text-xs font-medium text-muted-foreground hover:no-underline">
                                      <span className="flex items-center gap-1.5">
                                        <Shield className="h-3.5 w-3.5 text-primary" />
                                        {t("queries.advisoryInsights")}
                                      </span>
                                    </AccordionTrigger>
                                    <AccordionContent className="pb-3 space-y-3">
                                      <div className="space-y-1">
                                        <div className="flex items-center justify-between">
                                          <Tooltip>
                                            <TooltipTrigger asChild>
                                              <span className="text-xs text-muted-foreground flex items-center gap-1 cursor-help">
                                                {t("queries.modelConfidence")} <Info className="h-3 w-3" />
                                              </span>
                                            </TooltipTrigger>
                                            <TooltipContent><p className="text-xs max-w-[200px]">{t("queries.confidenceTooltip")}</p></TooltipContent>
                                          </Tooltip>
                                          <span className="text-xs font-semibold">{transparency.confidence}%</span>
                                        </div>
                                        <Progress value={transparency.confidence} className="h-1.5" aria-label={`Confidence ${transparency.confidence}%`} />
                                      </div>
                                      <div className="space-y-1">
                                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                                          <Database className="h-3 w-3" /> {t("queries.dataSources")}
                                        </span>
                                        <div className="flex flex-wrap gap-1">
                                          {transparency.sources.map((src, si) => (
                                            <Badge key={si} variant="secondary" className="text-[10px] px-1.5 py-0">{src}</Badge>
                                          ))}
                                        </div>
                                      </div>
                                      <div className="flex items-center justify-between">
                                        <span className="text-xs text-muted-foreground">{t("queries.reliabilityScore")}</span>
                                        <Badge variant={reliabilityColor} className="text-[10px]">
                                          {transparency.reliabilityLevel === "High" ? t("queries.reliabilityHigh") : transparency.reliabilityLevel === "Moderate" ? t("queries.reliabilityModerate") : t("queries.reliabilityExperimental")}
                                        </Badge>
                                      </div>
                                    </AccordionContent>
                                  </AccordionItem>
                                </Accordion>
                              );
                            })()}
                            {(() => {
                              const prevUser = currentMessages.slice(0, index).reverse().find(m => m.type === "user");
                              if (!prevUser) return null;
                              return (
                                <ExpertResponseWidget
                                  question={prevUser.message}
                                  aiAnswer={msg.message}
                                  conversationId={currentConversationId}
                                />
                              );
                            })()}
                          </>
                        )}
                        {msg.type === "user" && msg.imageUrl && (
                          <img src={msg.imageUrl} alt="Attachment" className="max-w-[200px] rounded-lg mt-2" />
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                {aiThinking && (
                  <div className="flex gap-3 justify-start">
                    <div className="flex gap-3 max-w-[85%]">
                      <Avatar className="h-8 w-8 shrink-0 mt-1">
                        <AvatarFallback className="bg-muted"><Bot className="h-4 w-4" /></AvatarFallback>
                      </Avatar>
                      <div className="rounded-2xl px-4 py-3 bg-muted text-foreground">
                        <div className="flex items-center gap-2 text-sm">
                          <Loader2 className="h-4 w-4 animate-spin text-primary" />
                          {t("queries.aiThinking")}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>
            ) : aiThinking ? (
              <div className="flex flex-col items-center justify-center h-full min-h-[50vh] text-center">
                <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4 animate-pulse">
                  <Bot className="h-8 w-8 text-primary" />
                </div>
                <h2 className="text-lg font-semibold text-foreground mb-1">{t("queries.aiThinking")}</h2>
                <p className="text-sm text-muted-foreground">{t("queries.aiThinkingDesc")}</p>
                <Loader2 className="h-6 w-6 animate-spin text-primary mt-4" />
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full min-h-[50vh] text-center">
                <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                  <MessageSquare className="h-8 w-8 text-muted-foreground" />
                </div>
                <h2 className="text-lg font-semibold text-foreground mb-1">{t("queries.title")}</h2>
                <p className="text-sm text-muted-foreground max-w-md">{t("queries.subtitle")}</p>
              </div>
            )}
          </div>
        </div>

        {/* Diagnosis preview */}
        {(imagePreview || diagnosing || diagnosis) && (
          <div className="shrink-0 border-t border-border bg-muted/30 px-4 py-3">
            <div className="max-w-3xl mx-auto flex gap-3 items-start">
              {imagePreview && <img src={imagePreview} alt="Preview" className="h-16 w-16 rounded-lg object-cover" />}
              {diagnosing && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />{t("queries.diagnosing")}
                </div>
              )}
              {diagnosis && (
                <Card className="flex-1">
                  <CardContent className="p-3 space-y-1.5">
                    <div className="flex items-center gap-2">
                      <Leaf className="h-4 w-4 text-destructive" />
                      <span className="text-sm font-semibold">{t("queries.diseaseDetected")}: {diagnosis.diseaseName}</span>
                      <Badge variant="secondary" className="text-xs">{t("queries.confidence")}: {diagnosis.confidence}%</Badge>
                    </div>
                    <div className="text-xs text-muted-foreground mt-2">
                      <strong className="text-foreground">{t("queries.treatment")}:</strong>
                      <div className="mt-1.5 space-y-1.5 pl-1">
                        {(() => {
                          const str = typeof diagnosis.treatment === 'string' ? diagnosis.treatment : (Array.isArray(diagnosis.treatment) ? diagnosis.treatment.join('. ') : String(diagnosis.treatment || ""));
                          return str.split('.').filter(s => s.trim().length > 0).map((sentence, i) => (
                            <p key={i} className="flex items-start gap-1.5 leading-relaxed">
                              <span className="text-primary font-bold mt-0.5">•</span> {sentence.trim()}.
                            </p>
                          ));
                        })()}
                      </div>
                    </div>
                    <div className="text-xs text-muted-foreground mt-2">
                      <strong className="text-foreground">{t("queries.prevention")}:</strong>
                      <div className="mt-1.5 space-y-1.5 pl-1">
                        {(() => {
                          const str = typeof diagnosis.prevention === 'string' ? diagnosis.prevention : (Array.isArray(diagnosis.prevention) ? diagnosis.prevention.join('. ') : String(diagnosis.prevention || ""));
                          return str.split('.').filter(s => s.trim().length > 0).map((sentence, i) => (
                            <p key={i} className="flex items-start gap-1.5 leading-relaxed">
                              <span className="text-primary font-bold mt-0.5">•</span> {sentence.trim()}.
                            </p>
                          ));
                        })()}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        )}

        {/* Fixed bottom input */}
        <div className="shrink-0 border-t border-border bg-background p-4">
          <div className="max-w-3xl mx-auto">
            {isListening && (
              <div className="flex items-center gap-2 mb-2 text-sm text-primary animate-pulse">
                <span className="h-2 w-2 rounded-full bg-destructive" />
                {t("queries.voiceListening")}
              </div>
            )}
            <form onSubmit={handleSubmit} className="relative">
              <div className="flex items-end gap-2 bg-muted/50 rounded-2xl border border-border p-2">
                <div className="flex gap-0.5 shrink-0">
                  <Button type="button" variant="ghost" size="icon" className="h-9 w-9 rounded-xl" onClick={() => document.getElementById("image-upload")?.click()}>
                    <Camera className="h-4 w-4 text-muted-foreground" />
                  </Button>
                  <input type="file" id="image-upload" accept="image/*" capture="environment" onChange={handleImageSelect} className="hidden" />
                  <Button type="button" variant="ghost" size="icon" className={`h-9 w-9 rounded-xl ${isListening ? "bg-destructive/10" : ""}`} onClick={handleVoiceToggle}>
                    {isListening ? <MicOff className="h-4 w-4 text-destructive" /> : <Mic className="h-4 w-4 text-muted-foreground" />}
                  </Button>
                </div>
                <Textarea
                  value={newQuery}
                  onChange={(e) => setNewQuery(e.target.value)}
                  placeholder={t("queries.placeholder")}
                  rows={1}
                  className="resize-none flex-1 min-h-[36px] max-h-[120px] border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 text-sm"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSubmit(e);
                    }
                  }}
                  disabled={submitting}
                />
                <Button type="submit" size="icon" className="h-9 w-9 rounded-xl shrink-0" disabled={submitting || !newQuery.trim()}>
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                </Button>
              </div>
              {selectedImage && !imagePreview && (
                <p className="text-xs text-muted-foreground mt-1.5 ml-2">📎 {selectedImage.name}</p>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Queries;
