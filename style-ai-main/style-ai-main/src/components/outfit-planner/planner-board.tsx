'use client';

import { useState, useEffect } from 'react';
import type { PlannedEvent, PlannedOutfitItem } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PlusCircle, Trash2, Edit3, CalendarDays, GripVertical, Save, XCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";


const initialOutfitItems: PlannedOutfitItem[] = [
  { id: 'item-1', name: 'White T-Shirt', category: 'top' },
  { id: 'item-2', name: 'Blue Jeans', category: 'bottom' },
  { id: 'item-3', name: 'Black Blazer', category: 'outerwear' },
  { id: 'item-4', name: 'Sneakers', category: 'shoes' },
  { id: 'item-5', name: 'Leather Belt', category: 'accessory' },
  { id: 'item-6', name: 'Summer Dress', category: 'full' },
];

export function OutfitPlannerBoard() {
  const [events, setEvents] = useState<PlannedEvent[]>([]);
  const [availableItems, setAvailableItems] = useState<PlannedOutfitItem[]>(initialOutfitItems);
  
  // Drag and Drop state
  const [draggedItem, setDraggedItem] = useState<PlannedOutfitItem | null>(null);
  const [draggedFromSource, setDraggedFromSource] = useState<boolean>(false); // true if from availableItems, false if from an event

  // Event management state
  const [newEventName, setNewEventName] = useState('');
  const [newEventDate, setNewEventDate] = useState('');
  
  // For editing an event
  const [editingEvent, setEditingEvent] = useState<PlannedEvent | null>(null);
  const [editEventName, setEditEventName] = useState('');
  const [editEventDate, setEditEventDate] = useState('');
  
  // For adding new item
  const [newItemName, setNewItemName] = useState('');
  const [newItemCategory, setNewItemCategory] = useState<PlannedOutfitItem['category']>('top');


  // Load events from local storage on mount
  useEffect(() => {
    const storedEvents = localStorage.getItem('styleAiOutfitEvents');
    if (storedEvents) {
      setEvents(JSON.parse(storedEvents));
    }
    const storedItems = localStorage.getItem('styleAiOutfitItems');
    if (storedItems) {
      setAvailableItems(JSON.parse(storedItems));
    } else {
      localStorage.setItem('styleAiOutfitItems', JSON.stringify(initialOutfitItems));
    }

  }, []);

  // Save events to local storage whenever they change
  useEffect(() => {
    localStorage.setItem('styleAiOutfitEvents', JSON.stringify(events));
  }, [events]);

  useEffect(() => {
    localStorage.setItem('styleAiOutfitItems', JSON.stringify(availableItems));
  }, [availableItems]);


  const handleAddNewItem = () => {
    if (!newItemName.trim()) return;
    const newItem: PlannedOutfitItem = {
      id: `item-${Date.now()}`,
      name: newItemName.trim(),
      category: newItemCategory,
    };
    setAvailableItems(prev => [...prev, newItem]);
    setNewItemName('');
  };


  const handleAddEvent = () => {
    if (!newEventName.trim() || !newEventDate.trim()) return;
    const newEvent: PlannedEvent = {
      id: `event-${Date.now()}`,
      eventName: newEventName,
      date: newEventDate,
      outfitItems: [],
    };
    setEvents(prev => [...prev, newEvent]);
    setNewEventName('');
    setNewEventDate('');
  };

  const handleStartEditEvent = (event: PlannedEvent) => {
    setEditingEvent(event);
    setEditEventName(event.eventName);
    setEditEventDate(event.date);
  };

  const handleSaveEditEvent = () => {
    if (!editingEvent || !editEventName.trim() || !editEventDate.trim()) return;
    setEvents(prevEvents => prevEvents.map(e => 
      e.id === editingEvent.id ? { ...e, eventName: editEventName, date: editEventDate } : e
    ));
    setEditingEvent(null);
  };

  const handleDeleteEvent = (eventId: string) => {
    setEvents(prev => prev.filter(event => event.id !== eventId));
  };

  const handleDragStart = (item: PlannedOutfitItem, fromSource: boolean) => {
    setDraggedItem(item);
    setDraggedFromSource(fromSource);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault(); // Necessary to allow dropping
  };

  const handleDropOnEvent = (eventId: string) => {
    if (!draggedItem) return;

    setEvents(prevEvents => prevEvents.map(event => {
      if (event.id === eventId) {
        // Avoid adding duplicate items to the same event
        if (event.outfitItems.find(item => item.id === draggedItem.id)) {
          return event;
        }
        return { ...event, outfitItems: [...event.outfitItems, draggedItem] };
      }
      return event;
    }));

    // If item was dragged from available items list and not an internal reorder (not implemented yet)
    if (draggedFromSource) {
      // Optional: remove from available items if you want it to be a "move" not "copy"
      // setAvailableItems(prev => prev.filter(item => item.id !== draggedItem.id));
    }
    
    setDraggedItem(null);
  };
  
  const removeItemFromEvent = (eventId: string, itemId: string) => {
    setEvents(prevEvents => prevEvents.map(event => {
      if (event.id === eventId) {
        return { ...event, outfitItems: event.outfitItems.filter(item => item.id !== itemId) };
      }
      return event;
    }));
  };

  const deleteAvailableItem = (itemId: string) => {
    // First, remove the item from all events
    setEvents(prevEvents => prevEvents.map(event => ({
      ...event,
      outfitItems: event.outfitItems.filter(item => item.id !== itemId)
    })));
    // Then, remove it from the available items list
    setAvailableItems(prevItems => prevItems.filter(item => item.id !== itemId));
  };


  return (
    <div className="flex flex-col lg:flex-row gap-6 p-4">
      {/* Available Items Column */}
      <Card className="w-full lg:w-1/3 shadow-lg">
        <CardHeader>
          <CardTitle className="text-xl">Available Outfit Items</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 max-h-[70vh] overflow-y-auto">
          <div className="space-y-2 mb-4 p-3 border rounded-md">
             <h3 className="font-semibold">Add New Item</h3>
             <Input 
               placeholder="Item Name (e.g. Red Scarf)" 
               value={newItemName} 
               onChange={(e) => setNewItemName(e.target.value)}
               className="mb-2"
             />
             <Select value={newItemCategory} onValueChange={(value) => setNewItemCategory(value as PlannedOutfitItem['category'])}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="top">Top</SelectItem>
                  <SelectItem value="bottom">Bottom</SelectItem>
                  <SelectItem value="outerwear">Outerwear</SelectItem>
                  <SelectItem value="shoes">Shoes</SelectItem>
                  <SelectItem value="accessory">Accessory</SelectItem>
                  <SelectItem value="full">Full Outfit</SelectItem>
                </SelectContent>
              </Select>
             <Button onClick={handleAddNewItem} size="sm" className="w-full mt-1">
               <PlusCircle className="mr-2 h-4 w-4"/> Add Item
             </Button>
           </div>

          {availableItems.map(item => (
            <div
              key={item.id}
              draggable
              onDragStart={() => handleDragStart(item, true)}
              className="p-3 border rounded-md bg-background hover:bg-accent/10 cursor-grab flex justify-between items-center"
            >
              <div className="flex items-center">
                <GripVertical className="mr-2 h-5 w-5 text-muted-foreground cursor-grab" />
                <span>{item.name} <span className="text-xs text-muted-foreground">({item.category})</span></span>
              </div>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive/70 hover:text-destructive">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete Item: {item.name}?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will remove the item from the available list and any planned outfits. This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => deleteAvailableItem(item.id)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          ))}
          {availableItems.length === 0 && <p className="text-muted-foreground text-sm">No items available. Add some items to get started!</p>}
        </CardContent>
      </Card>

      {/* Events Column */}
      <div className="w-full lg:w-2/3 space-y-6">
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl">Add New Event</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Input 
              placeholder="Event Name (e.g., Work Meeting, Weekend Brunch)" 
              value={newEventName} 
              onChange={(e) => setNewEventName(e.target.value)}
              className="mb-2"
            />
            <Input 
              type="date" 
              value={newEventDate} 
              onChange={(e) => setNewEventDate(e.target.value)}
              className="mb-2"
            />
            <Button onClick={handleAddEvent} className="w-full sm:w-auto">
              <PlusCircle className="mr-2 h-4 w-4"/> Add Event
            </Button>
          </CardContent>
        </Card>

        {editingEvent && (
          <AlertDialog open={!!editingEvent} onOpenChange={() => !editingEvent && setEditingEvent(null)}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Edit Event</AlertDialogTitle>
              </AlertDialogHeader>
              <div className="space-y-3 py-4">
                <div>
                  <Label htmlFor="editEventName">Event Name</Label>
                  <Input 
                    id="editEventName"
                    value={editEventName} 
                    onChange={(e) => setEditEventName(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="editEventDate">Event Date</Label>
                  <Input 
                    id="editEventDate"
                    type="date" 
                    value={editEventDate} 
                    onChange={(e) => setEditEventDate(e.target.value)}
                  />
                </div>
              </div>
              <AlertDialogFooter>
                <Button variant="outline" onClick={() => setEditingEvent(null)}>Cancel</Button>
                <Button onClick={handleSaveEditEvent}><Save className="mr-2 h-4 w-4"/> Save Changes</Button>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}

        <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
          {events.sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime()).map(event => (
            <Card 
              key={event.id} 
              className="bg-card shadow-md"
              onDragOver={handleDragOver}
              onDrop={() => handleDropOnEvent(event.id)}
            >
              <CardHeader className="flex flex-row justify-between items-center pb-2">
                <div>
                  <CardTitle className="text-lg flex items-center">
                    <CalendarDays className="mr-2 h-5 w-5 text-primary"/> {event.eventName}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">{new Date(event.date).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                </div>
                <div className="space-x-1">
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleStartEditEvent(event)}>
                    <Edit3 className="h-4 w-4" />
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                       <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive/70 hover:text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Event: {event.eventName}?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This will remove the event and its planned outfit. This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => handleDeleteEvent(event.id)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </CardHeader>
              <CardContent className="min-h-[80px] border-t pt-4 space-y-2">
                {event.outfitItems.length > 0 ? event.outfitItems.map(item => (
                  <div key={item.id} className="p-2 border rounded-md bg-secondary/30 flex justify-between items-center">
                    <span>{item.name} <span className="text-xs text-muted-foreground">({item.category})</span></span>
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive/50 hover:text-destructive" onClick={() => removeItemFromEvent(event.id, item.id)}>
                      <XCircle className="h-4 w-4" />
                    </Button>
                  </div>
                )) : (
                  <p className="text-sm text-muted-foreground">Drag items here to plan your outfit.</p>
                )}
              </CardContent>
            </Card>
          ))}
          {events.length === 0 && <p className="text-muted-foreground text-center py-8">No events planned yet. Add an event to start organizing your outfits!</p>}
        </div>
      </div>
    </div>
  );
}
