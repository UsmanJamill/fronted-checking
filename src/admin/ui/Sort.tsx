'use client';
import { closestCenter, DndContext, KeyboardSensor, MouseSensor, TouchSensor, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { arrayMove, rectSortingStrategy, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical } from 'lucide-react';
import { createContext, useContext, useId, type ReactNode } from 'react';

type Bind = Pick<ReturnType<typeof useSortable>, 'attributes' | 'listeners' | 'setActivatorNodeRef'>;
const Ctx = createContext<Bind | null>(null);

/** List or grid whose items can be dragged with a mouse, by touch (hold briefly) or with the keyboard (Space, arrows, Space). */
export function SortList<T>({ items, id, onChange, grid, as: Box = 'ul', className, children, after }: { items: T[]; id: (x: T) => string; onChange: (next: T[]) => void; grid?: boolean; as?: 'ul' | 'div'; className?: string; children: (x: T, i: number) => ReactNode; after?: ReactNode }) {
  const key = useId(), ids = items.map(id), sensors = useSensors(useSensor(MouseSensor, { activationConstraint: { distance: 5 } }), useSensor(TouchSensor, { activationConstraint: { delay: 160, tolerance: 8 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
  const end = ({ active, over }: DragEndEvent) => { if (!over || active.id === over.id) return; const from = ids.indexOf(String(active.id)), to = ids.indexOf(String(over.id)); if (from >= 0 && to >= 0) onChange(arrayMove(items, from, to)); };
  return <DndContext id={key} sensors={sensors} collisionDetection={closestCenter} onDragEnd={end}><SortableContext items={ids} strategy={grid ? rectSortingStrategy : verticalListSortingStrategy}><Box className={className}>{items.map((x, i) => children(x, i))}{after}</Box></SortableContext></DndContext>;
}

/** `whole` lets the item be dragged from anywhere; otherwise only by its <Grip />. */
export function SortItem({ id, as: Box = 'li', className = '', whole, name, children }: { id: string; as?: 'li' | 'div'; className?: string; whole?: boolean; name?: string; children: ReactNode }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id });
  return <Box ref={setNodeRef} className={`${className}${isDragging ? ' is-dragging' : ''}`} style={{ transform: CSS.Translate.toString(transform), transition }} {...(whole ? { ...attributes, ...listeners, 'aria-label': name } : {})}><Ctx.Provider value={{ attributes, listeners, setActivatorNodeRef }}>{children}</Ctx.Provider></Box>;
}
export function Grip({ name }: { name: string }) {
  const c = useContext(Ctx);
  return <button type="button" className="icon grip" ref={c?.setActivatorNodeRef} {...c?.attributes} {...c?.listeners} aria-label={`Drag to move ${name}`} title="Drag to move"><GripVertical size={20} /></button>;
}
