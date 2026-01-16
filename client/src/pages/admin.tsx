import { useState, useEffect } from "react";
import Layout from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Save, RefreshCw, ChevronDown, ChevronRight, Plus, Trash2 } from "lucide-react";

// Types
import { DEFAULT_LEADERSHIP_SLOTS, Slot } from "@/data/chapterLeadershipDefaults";
import { TERRITORY_META, TerritoryMeta } from "@/data/fcfMapData";
import { DEFAULT_TRAIL_STEPS, TrailStep } from "@/data/trailData";
import { DEFAULT_EVENTS, Event, DEFAULT_CONTACT, ContactInfo } from "@/data/siteSettings";
import { LeadershipSlotCard } from "@/components/LeadershipSlotCard";
import woodTexture from "@assets/generated_images/dark_rustic_wood_texture.png";

export default function AdminDashboard() {
  return (
    <Layout>
      <div 
        className="min-h-screen bg-background relative"
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.9), rgba(0,0,0,0.9)), url(${woodTexture})`,
          backgroundSize: 'cover',
          backgroundAttachment: 'fixed'
        }}
      >
        <div className="container mx-auto px-6 py-12 relative z-10">
          <h1 className="text-4xl font-display font-bold text-white mb-6">Admin Dashboard</h1>
          
          <Tabs defaultValue="national" className="w-full">
            <TabsList className="bg-[#3a2718]/50 border border-[#5c4033] mb-8 overflow-x-auto h-auto p-1 flex-wrap">
              <TabsTrigger value="national" className="text-gray-300 data-[state=active]:bg-[#5c4033] data-[state=active]:text-[#d4b483]">National Leadership</TabsTrigger>
              <TabsTrigger value="territories" className="text-gray-300 data-[state=active]:bg-[#5c4033] data-[state=active]:text-[#d4b483]">Territory Management</TabsTrigger>
              <TabsTrigger value="trail" className="text-gray-300 data-[state=active]:bg-[#5c4033] data-[state=active]:text-[#d4b483]">Trail of the Grizzly</TabsTrigger>
              <TabsTrigger value="events" className="text-gray-300 data-[state=active]:bg-[#5c4033] data-[state=active]:text-[#d4b483]">Events</TabsTrigger>
              <TabsTrigger value="contact" className="text-gray-300 data-[state=active]:bg-[#5c4033] data-[state=active]:text-[#d4b483]">Contact Info</TabsTrigger>
            </TabsList>
            
            <TabsContent value="national">
              <NationalLeadershipEditor />
            </TabsContent>
            
            <TabsContent value="territories">
              <TerritoryEditor />
            </TabsContent>
            
            <TabsContent value="trail">
              <TrailEditor />
            </TabsContent>

            <TabsContent value="events">
              <EventsEditor />
            </TabsContent>

            <TabsContent value="contact">
              <ContactEditor />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </Layout>
  );
}

// --- Subcomponents ---

function EventsEditor() {
  const [events, setEvents] = useState<Event[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem("fcf_site_events");
    if (saved) {
      setEvents(JSON.parse(saved));
    } else {
      setEvents(DEFAULT_EVENTS);
    }
  }, []);

  const handleSave = () => {
    localStorage.setItem("fcf_site_events", JSON.stringify(events));
    toast.success("Events Saved Successfully");
  };

  const updateEvent = (id: string, field: keyof Event, value: any) => {
    setEvents(prev => prev.map(e => e.id === id ? { ...e, [field]: value } : e));
  };

  const addEvent = () => {
    const newEvent: Event = {
      id: Date.now().toString(),
      title: "New Event",
      date: "Month Day, Year",
      type: "Trace",
      location: "Event Location",
      price: "$0.00"
    };
    setEvents([...events, newEvent]);
  };

  const removeEvent = (id: string) => {
    setEvents(prev => prev.filter(e => e.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-display font-bold text-[#d4b483] uppercase">Manage Events</h2>
        <div className="flex gap-2">
          <Button onClick={addEvent} variant="outline" className="border-primary/50 text-primary">
            <Plus className="w-4 h-4 mr-2" /> Add Event
          </Button>
          <Button onClick={handleSave} className="bg-primary text-white">
            <Save className="w-4 h-4 mr-2" /> Save Events
          </Button>
        </div>
      </div>
      <div className="grid gap-6">
        {events.map((event) => (
          <Card key={event.id} className="bg-[#2a1e16] border border-[#5c4033]">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <Input 
                className="bg-transparent border-none text-xl font-display font-bold text-white focus-visible:ring-0 p-0 h-auto"
                value={event.title}
                onChange={e => updateEvent(event.id, 'title', e.target.value)}
              />
              <Button variant="ghost" size="sm" onClick={() => removeEvent(event.id)} className="text-red-400 hover:text-red-300 hover:bg-red-400/10">
                <Trash2 className="w-4 h-4" />
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-gray-400">Date</Label>
                  <Input 
                    className="bg-black/20 border-[#5c4033]/50 text-white"
                    value={event.date}
                    onChange={e => updateEvent(event.id, 'date', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-400">Type</Label>
                  <select 
                    className="w-full bg-black/20 border border-[#5c4033]/50 text-white rounded-md p-2"
                    value={event.type}
                    onChange={e => updateEvent(event.id, 'type', e.target.value)}
                  >
                    <option value="Trace">Trace</option>
                    <option value="Rendezvous">Rendezvous</option>
                    <option value="Territorial Rendezvous">Territorial Rendezvous</option>
                    <option value="Joint Territorial">Joint Territorial</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-400">Location</Label>
                  <Input 
                    className="bg-black/20 border-[#5c4033]/50 text-white"
                    value={event.location}
                    onChange={e => updateEvent(event.id, 'location', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-400">Price</Label>
                  <Input 
                    className="bg-black/20 border-[#5c4033]/50 text-white"
                    value={event.price}
                    onChange={e => updateEvent(event.id, 'price', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-400">Event Image</Label>
                  <div 
                    className="border-2 border-dashed border-[#5c4033]/50 rounded-lg p-4 bg-black/20 text-center hover:border-primary transition-colors cursor-pointer"
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const file = e.dataTransfer.files[0];
                      if (file && file.type.startsWith('image/')) {
                        const reader = new FileReader();
                        reader.onload = (readerEvent) => {
                          updateEvent(event.id, 'imageUrl', readerEvent.target?.result as string);
                          toast.success("Image dropped and ready!");
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                    onClick={() => {
                      const input = document.createElement('input');
                      input.type = 'file';
                      input.accept = 'image/*';
                      input.onchange = (e: any) => {
                        const file = e.target.files[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (readerEvent) => {
                            updateEvent(event.id, 'imageUrl', readerEvent.target?.result as string);
                            toast.success("Image selected and ready!");
                          };
                          reader.readAsDataURL(file);
                        }
                      };
                      input.click();
                    }}
                  >
                    {event.imageUrl ? (
                      <div className="relative group">
                        <img src={event.imageUrl} alt="Preview" className="h-20 mx-auto rounded border border-[#5c4033]" />
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity rounded">
                          <span className="text-[10px] uppercase font-bold text-white">Change Image</span>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <Plus className="w-6 h-6 mx-auto text-gray-500" />
                        <p className="text-[10px] text-gray-500 uppercase font-bold">Drop Image or Click</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {event.type === "Joint Territorial" && (
                <div className="space-y-2">
                  <Label className="text-gray-400">Joining Territories (Comma separated)</Label>
                  <Input 
                    className="bg-black/20 border-[#5c4033]/50 text-white"
                    placeholder="Explorers, Plainsmen, etc."
                    value={event.joiningTerritories?.join(", ") || ""}
                    onChange={e => updateEvent(event.id, 'joiningTerritories', e.target.value.split(",").map(t => t.trim()))}
                  />
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function ContactEditor() {
  const [contact, setContact] = useState<ContactInfo>(DEFAULT_CONTACT);

  useEffect(() => {
    const saved = localStorage.getItem("fcf_site_contact");
    if (saved) {
      setContact(JSON.parse(saved));
    }
  }, []);

  const handleSave = () => {
    localStorage.setItem("fcf_site_contact", JSON.stringify(contact));
    toast.success("Contact Info Saved Successfully");
  };

  return (
    <Card className="bg-[#2a1e16] border border-[#5c4033]">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-white font-display text-xl uppercase tracking-widest">Global Site Settings</CardTitle>
        <Button onClick={handleSave} className="bg-primary text-white">
          <Save className="w-4 h-4 mr-2" /> Save Settings
        </Button>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label className="text-gray-400">Public Email</Label>
            <Input 
              className="bg-black/20 border-[#5c4033]/50 text-white"
              value={contact.email}
              onChange={e => setContact({ ...contact, email: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label className="text-gray-400">Phone Number</Label>
            <Input 
              className="bg-black/20 border-[#5c4033]/50 text-white"
              value={contact.phone}
              onChange={e => setContact({ ...contact, phone: e.target.value })}
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label className="text-gray-400">Office Address</Label>
          <Input 
            className="bg-black/20 border-[#5c4033]/50 text-white"
            value={contact.address}
            onChange={e => setContact({ ...contact, address: e.target.value })}
          />
        </div>
        <div className="grid md:grid-cols-2 gap-6 pt-4 border-t border-[#5c4033]/30">
          <div className="space-y-2">
            <Label className="text-gray-400">FCF Motto (Latin)</Label>
            <Input 
              className="bg-black/20 border-[#5c4033]/50 text-white font-serif italic"
              value={contact.motto}
              onChange={e => setContact({ ...contact, motto: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label className="text-gray-400">Motto Translation</Label>
            <Input 
              className="bg-black/20 border-[#5c4033]/50 text-white"
              value={contact.mottoTranslation}
              onChange={e => setContact({ ...contact, mottoTranslation: e.target.value })}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function NationalLeadershipEditor() {
  const [slots, setSlots] = useState<Slot[]>([]);
  
  useEffect(() => {
    const saved = localStorage.getItem("fcf_chapter_leadership");
    if (saved) {
      setSlots(JSON.parse(saved));
    } else {
      setSlots(DEFAULT_LEADERSHIP_SLOTS);
    }
  }, []);

  const handleFieldChange = (id: string, field: keyof Slot, value: string) => {
    setSlots(current => 
      current.map(slot => 
        slot.id === id ? { ...slot, [field]: value } : slot
      )
    );
  };

  const handleSave = () => {
    localStorage.setItem("fcf_chapter_leadership", JSON.stringify(slots));
    toast.success("Finalized and added to FCF National Leadership! All changes are good to go.");
  };

  const handleReset = () => {
    if (confirm("Reset to default?")) {
      setSlots(DEFAULT_LEADERSHIP_SLOTS);
      localStorage.removeItem("fcf_chapter_leadership");
      toast.info("Reset to defaults");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={handleReset} className="border-red-900/50 text-red-400">
          <RefreshCw className="w-4 h-4 mr-2" /> Reset
        </Button>
        <Button onClick={handleSave} className="bg-primary text-white">
          <Save className="w-4 h-4 mr-2" /> Save Changes
        </Button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {slots.map((slot) => (
          <LeadershipSlotCard
            key={slot.id}
            slot={slot}
            isEditing={true}
            onChange={handleFieldChange}
          />
        ))}
      </div>
    </div>
  );
}

function TerritoryEditor() {
  const [territories, setTerritories] = useState<Record<string, TerritoryMeta>>(TERRITORY_META);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("fcf_territory_data");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Merge
        const merged = { ...TERRITORY_META };
        Object.keys(parsed).forEach(key => {
          if (Object.prototype.hasOwnProperty.call(merged, key)) {
             // @ts-ignore
             merged[key] = { ...merged[key], ...parsed[key] };
          }
        });
        setTerritories(merged);
      } catch (e) {
        console.error("Failed", e);
      }
    }
  }, []);

  const handleSave = () => {
    localStorage.setItem("fcf_territory_data", JSON.stringify(territories));
    toast.success("Territories Saved");
  };

  const updateTerritory = (tId: string, newData: TerritoryMeta) => {
    setTerritories(prev => ({
      ...prev,
      [tId]: newData
    }));
  };

  return (
    <div className="space-y-6 pb-20">
      <div className="flex justify-end">
        <Button onClick={handleSave} className="bg-primary text-white">
          <Save className="w-4 h-4 mr-2" /> Save All Territories
        </Button>
      </div>

      <div className="space-y-4">
        {Object.values(territories).filter(t => t.id !== 'unassigned').map(territory => (
          <Card key={territory.id} className="bg-[#2a1e16] border border-[#5c4033]">
            <CardHeader 
              className="cursor-pointer hover:bg-white/5 transition-colors flex flex-row items-center justify-between"
              onClick={() => setExpanded(expanded === territory.id ? null : territory.id)}
            >
              <div className="flex items-center gap-3">
                 <div className="w-4 h-4 rounded-full" style={{ backgroundColor: territory.color }}></div>
                 <CardTitle className="text-white font-display text-xl">{territory.name}</CardTitle>
              </div>
              {expanded === territory.id ? <ChevronDown className="text-[#5c4033]" /> : <ChevronRight className="text-[#5c4033]" />}
            </CardHeader>
            
            {expanded === territory.id && (
              <CardContent className="pt-0 space-y-6">
                 {/* Contact */}
                 <div className="grid grid-cols-2 gap-4 border-t border-[#5c4033]/30 pt-4">
                    <div>
                      <Label className="text-gray-400">Email</Label>
                      <Input 
                        className="bg-black/20 border-[#5c4033]/50 text-white"
                        value={territory.contact.email}
                        onChange={e => updateTerritory(territory.id, {
                          ...territory,
                          contact: { ...territory.contact, email: e.target.value }
                        })}
                      />
                    </div>
                    <div>
                      <Label className="text-gray-400">Phone</Label>
                      <Input 
                        className="bg-black/20 border-[#5c4033]/50 text-white"
                        value={territory.contact.phone}
                        onChange={e => updateTerritory(territory.id, {
                          ...territory,
                          contact: { ...territory.contact, phone: e.target.value }
                        })}
                      />
                    </div>
                 </div>

                 {/* Leadership */}
                 <div className="border-t border-[#5c4033]/30 pt-4">
                   <h3 className="text-[#d4b483] font-bold mb-4 uppercase tracking-widest text-sm">Leadership Roles</h3>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     {territory.leadership.map((role, idx) => (
                       <div key={idx} className="bg-black/20 p-3 rounded border border-[#5c4033]/30">
                          <Label className="text-[#d4b483] text-xs uppercase mb-2 block">{role.role}</Label>
                          <div className="space-y-2">
                             <Input 
                               placeholder="Name"
                               className="h-8 bg-transparent border-[#5c4033]/30 text-white text-sm"
                               value={role.name}
                               onChange={e => {
                                 const newL = [...territory.leadership];
                                 newL[idx] = { ...newL[idx], name: e.target.value };
                                 updateTerritory(territory.id, { ...territory, leadership: newL });
                               }}
                             />
                             <div className="grid grid-cols-2 gap-2">
                               <Input 
                                  placeholder="FCF Name"
                                  className="h-8 bg-transparent border-[#5c4033]/30 text-white text-xs"
                                  value={role.fcfName || ""}
                                  onChange={e => {
                                    const newL = [...territory.leadership];
                                    newL[idx] = { ...newL[idx], fcfName: e.target.value };
                                    updateTerritory(territory.id, { ...territory, leadership: newL });
                                  }}
                               />
                               <Input 
                                  placeholder="Notes"
                                  className="h-8 bg-transparent border-[#5c4033]/30 text-white text-xs"
                                  value={role.notes || ""}
                                  onChange={e => {
                                    const newL = [...territory.leadership];
                                    newL[idx] = { ...newL[idx], notes: e.target.value };
                                    updateTerritory(territory.id, { ...territory, leadership: newL });
                                  }}
                               />
                             </div>
                          </div>
                       </div>
                     ))}
                   </div>
                 </div>
              </CardContent>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}

function TrailEditor() {
  const [steps, setSteps] = useState<TrailStep[]>(DEFAULT_TRAIL_STEPS);

  useEffect(() => {
    const saved = localStorage.getItem("fcf_trail_data");
    if (saved) {
      setSteps(JSON.parse(saved));
    }
  }, []);

  const handleSave = () => {
    localStorage.setItem("fcf_trail_data", JSON.stringify(steps));
    toast.success("Trail Data Saved");
  };

  const updateStep = (idx: number, field: keyof TrailStep, value: any) => {
    const newSteps = [...steps];
    newSteps[idx] = { ...newSteps[idx], [field]: value };
    setSteps(newSteps);
  };

  const handleReset = () => {
    if (confirm("Reset Trail data to defaults?")) {
      setSteps(DEFAULT_TRAIL_STEPS);
      localStorage.removeItem("fcf_trail_data");
      toast.info("Reset to defaults");
    }
  };

  return (
    <div className="space-y-6 pb-20">
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={handleReset} className="border-red-900/50 text-red-400">
          <RefreshCw className="w-4 h-4 mr-2" /> Reset Defaults
        </Button>
        <Button onClick={handleSave} className="bg-primary text-white">
          <Save className="w-4 h-4 mr-2" /> Save Trail Data
        </Button>
      </div>

      <div className="grid gap-6">
        {steps.map((step, idx) => (
          <Card key={step.id} className="bg-[#2a1e16] border border-[#5c4033]">
            <CardHeader>
              <div className="flex justify-between items-center">
                 <CardTitle className="text-white text-lg font-display">Step {idx + 1}: {step.id}</CardTitle>
                 <span className={`px-2 py-1 text-xs uppercase rounded bg-black/40 text-[#d4b483]`}>{step.level}</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
               <div>
                 <Label className="text-gray-400">Title</Label>
                 <Input 
                   className="bg-black/20 border-[#5c4033]/50 text-white"
                   value={step.title}
                   onChange={e => updateStep(idx, 'title', e.target.value)}
                 />
               </div>
               <div>
                 <Label className="text-gray-400">Description</Label>
                 <Textarea 
                   className="bg-black/20 border-[#5c4033]/50 text-white"
                   value={step.description}
                   onChange={e => updateStep(idx, 'description', e.target.value)}
                 />
               </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
