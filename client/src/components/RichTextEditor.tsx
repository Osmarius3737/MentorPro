
import React, { useCallback, useMemo, useState } from 'react';
import { createEditor, Descendant, Editor, Transforms, Element as SlateElement, Range } from 'slate';
import { Slate, Editable, withReact, useSlate, useSelected, useFocused } from 'slate-react';
import { withHistory } from 'slate-history';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { 
  Bold, 
  Italic, 
  Underline, 
  List, 
  ListOrdered, 
  Quote, 
  Code, 
  Heading1, 
  Heading2, 
  Heading3,
  Link,
  Image,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify
} from 'lucide-react';

const HOTKEYS = {
  'mod+b': 'bold',
  'mod+i': 'italic',
  'mod+u': 'underline',
  'mod+`': 'code',
};

const LIST_TYPES = ['numbered-list', 'bulleted-list'];
const TEXT_ALIGN_TYPES = ['left', 'center', 'right', 'justify'];

interface RichTextEditorProps {
  value: Descendant[];
  onChange: (value: Descendant[]) => void;
  placeholder?: string;
  className?: string;
}

const RichTextEditor: React.FC<RichTextEditorProps> = ({
  value,
  onChange,
  placeholder = "Start writing...",
  className = ""
}) => {
  const renderElement = useCallback((props: any) => <Element {...props} />, []);
  const renderLeaf = useCallback((props: any) => <Leaf {...props} />, []);
  const editor = useMemo(() => withHistory(withReact(createEditor())), []);

  const handleKeyDown = (event: React.KeyboardEvent) => {
    for (const hotkey in HOTKEYS) {
      if (isHotkey(hotkey, event)) {
        event.preventDefault();
        const mark = HOTKEYS[hotkey as keyof typeof HOTKEYS];
        toggleMark(editor, mark);
      }
    }
  };

  return (
    <div className={`border rounded-lg ${className}`}>
      <Slate editor={editor} initialValue={value} onValueChange={onChange}>
        <Toolbar />
        <div className="p-4">
          <Editable
            renderElement={renderElement}
            renderLeaf={renderLeaf}
            placeholder={placeholder}
            spellCheck
            autoFocus
            onKeyDown={handleKeyDown}
            className="min-h-[200px] focus:outline-none"
          />
        </div>
      </Slate>
    </div>
  );
};

const Toolbar = () => {
  return (
    <div className="border-b p-2 flex flex-wrap gap-1 items-center">
      <MarkButton format="bold" icon={<Bold className="h-4 w-4" />} />
      <MarkButton format="italic" icon={<Italic className="h-4 w-4" />} />
      <MarkButton format="underline" icon={<Underline className="h-4 w-4" />} />
      <MarkButton format="code" icon={<Code className="h-4 w-4" />} />
      
      <Separator orientation="vertical" className="h-6 mx-1" />
      
      <BlockButton format="heading-one" icon={<Heading1 className="h-4 w-4" />} />
      <BlockButton format="heading-two" icon={<Heading2 className="h-4 w-4" />} />
      <BlockButton format="heading-three" icon={<Heading3 className="h-4 w-4" />} />
      
      <Separator orientation="vertical" className="h-6 mx-1" />
      
      <BlockButton format="bulleted-list" icon={<List className="h-4 w-4" />} />
      <BlockButton format="numbered-list" icon={<ListOrdered className="h-4 w-4" />} />
      <BlockButton format="block-quote" icon={<Quote className="h-4 w-4" />} />
      
      <Separator orientation="vertical" className="h-6 mx-1" />
      
      <AlignButton format="left" icon={<AlignLeft className="h-4 w-4" />} />
      <AlignButton format="center" icon={<AlignCenter className="h-4 w-4" />} />
      <AlignButton format="right" icon={<AlignRight className="h-4 w-4" />} />
      <AlignButton format="justify" icon={<AlignJustify className="h-4 w-4" />} />
      
      <Separator orientation="vertical" className="h-6 mx-1" />
      
      <LinkButton />
      <ImageButton />
    </div>
  );
};

const MarkButton = ({ format, icon }: { format: string; icon: React.ReactNode }) => {
  const editor = useSlate();
  return (
    <Button
      variant={isMarkActive(editor, format) ? "default" : "ghost"}
      size="sm"
      onMouseDown={(event) => {
        event.preventDefault();
        toggleMark(editor, format);
      }}
    >
      {icon}
    </Button>
  );
};

const BlockButton = ({ format, icon }: { format: string; icon: React.ReactNode }) => {
  const editor = useSlate();
  return (
    <Button
      variant={isBlockActive(editor, format, TEXT_ALIGN_TYPES.includes(format) ? 'align' : 'type') ? "default" : "ghost"}
      size="sm"
      onMouseDown={(event) => {
        event.preventDefault();
        toggleBlock(editor, format);
      }}
    >
      {icon}
    </Button>
  );
};

const AlignButton = ({ format, icon }: { format: string; icon: React.ReactNode }) => {
  const editor = useSlate();
  return (
    <Button
      variant={isBlockActive(editor, format, 'align') ? "default" : "ghost"}
      size="sm"
      onMouseDown={(event) => {
        event.preventDefault();
        toggleBlock(editor, format);
      }}
    >
      {icon}
    </Button>
  );
};

const LinkButton = () => {
  const editor = useSlate();
  return (
    <Button
      variant={isLinkActive(editor) ? "default" : "ghost"}
      size="sm"
      onMouseDown={(event) => {
        event.preventDefault();
        const url = window.prompt('Enter the URL of the link:');
        if (!url) return;
        insertLink(editor, url);
      }}
    >
      <Link className="h-4 w-4" />
    </Button>
  );
};

const ImageButton = () => {
  const editor = useSlate();
  return (
    <Button
      variant="ghost"
      size="sm"
      onMouseDown={(event) => {
        event.preventDefault();
        const url = window.prompt('Enter the URL of the image:');
        if (!url) return;
        insertImage(editor, url);
      }}
    >
      <Image className="h-4 w-4" />
    </Button>
  );
};

const Element = ({ attributes, children, element }: any) => {
  const style = { textAlign: element.align };
  
  switch (element.type) {
    case 'block-quote':
      return (
        <blockquote style={style} {...attributes} className="border-l-4 border-gray-300 pl-4 italic">
          {children}
        </blockquote>
      );
    case 'bulleted-list':
      return (
        <ul style={style} {...attributes} className="list-disc list-inside">
          {children}
        </ul>
      );
    case 'heading-one':
      return (
        <h1 style={style} {...attributes} className="text-3xl font-bold">
          {children}
        </h1>
      );
    case 'heading-two':
      return (
        <h2 style={style} {...attributes} className="text-2xl font-bold">
          {children}
        </h2>
      );
    case 'heading-three':
      return (
        <h3 style={style} {...attributes} className="text-xl font-bold">
          {children}
        </h3>
      );
    case 'list-item':
      return (
        <li style={style} {...attributes}>
          {children}
        </li>
      );
    case 'numbered-list':
      return (
        <ol style={style} {...attributes} className="list-decimal list-inside">
          {children}
        </ol>
      );
    case 'link':
      return (
        <a {...attributes} href={element.url} className="text-blue-600 underline">
          {children}
        </a>
      );
    case 'image':
      return <ImageElement {...attributes} element={element}>{children}</ImageElement>;
    default:
      return (
        <p style={style} {...attributes}>
          {children}
        </p>
      );
  }
};

const ImageElement = ({ attributes, children, element }: any) => {
  const selected = useSelected();
  const focused = useFocused();
  
  return (
    <div {...attributes}>
      <div contentEditable={false} className="relative">
        <img
          src={element.url}
          alt=""
          className={`block max-w-full h-auto ${selected && focused ? 'ring-2 ring-blue-500' : ''}`}
        />
      </div>
      {children}
    </div>
  );
};

const Leaf = ({ attributes, children, leaf }: any) => {
  if (leaf.bold) {
    children = <strong>{children}</strong>;
  }

  if (leaf.code) {
    children = <code className="bg-gray-100 px-1 rounded">{children}</code>;
  }

  if (leaf.italic) {
    children = <em>{children}</em>;
  }

  if (leaf.underline) {
    children = <u>{children}</u>;
  }

  return <span {...attributes}>{children}</span>;
};

// Helper functions
const isHotkey = (hotkey: string, event: React.KeyboardEvent): boolean => {
  const { key, ctrlKey, metaKey, shiftKey, altKey } = event;
  const parts = hotkey.split('+');
  
  let expectedCtrl = false;
  let expectedMeta = false;
  let expectedShift = false;
  let expectedAlt = false;
  let expectedKey = '';
  
  parts.forEach(part => {
    if (part === 'mod') {
      expectedCtrl = true;
      expectedMeta = true;
    } else if (part === 'ctrl') {
      expectedCtrl = true;
    } else if (part === 'meta') {
      expectedMeta = true;
    } else if (part === 'shift') {
      expectedShift = true;
    } else if (part === 'alt') {
      expectedAlt = true;
    } else {
      expectedKey = part;
    }
  });
  
  return (
    (expectedCtrl && ctrlKey) || (expectedMeta && metaKey) &&
    expectedShift === shiftKey &&
    expectedAlt === altKey &&
    key.toLowerCase() === expectedKey
  );
};

const isMarkActive = (editor: Editor, format: string) => {
  const marks = Editor.marks(editor);
  return marks ? marks[format as keyof typeof marks] === true : false;
};

const toggleMark = (editor: Editor, format: string) => {
  const isActive = isMarkActive(editor, format);

  if (isActive) {
    Editor.removeMark(editor, format);
  } else {
    Editor.addMark(editor, format, true);
  }
};

const isBlockActive = (editor: Editor, format: string, blockType = 'type') => {
  const { selection } = editor;
  if (!selection) return false;

  const [match] = Array.from(
    Editor.nodes(editor, {
      at: Editor.unhangRange(editor, selection),
      match: n =>
        !Editor.isEditor(n) &&
        SlateElement.isElement(n) &&
        n[blockType as keyof typeof n] === format,
    })
  );

  return !!match;
};

const toggleBlock = (editor: Editor, format: string) => {
  const isActive = isBlockActive(
    editor,
    format,
    TEXT_ALIGN_TYPES.includes(format) ? 'align' : 'type'
  );
  const isList = LIST_TYPES.includes(format);

  Transforms.unwrapNodes(editor, {
    match: n =>
      !Editor.isEditor(n) &&
      SlateElement.isElement(n) &&
      LIST_TYPES.includes(n.type as string) &&
      !TEXT_ALIGN_TYPES.includes(format),
    split: true,
  });

  let newProperties: Partial<SlateElement>;
  if (TEXT_ALIGN_TYPES.includes(format)) {
    newProperties = {
      align: isActive ? undefined : format,
    };
  } else {
    newProperties = {
      type: isActive ? 'paragraph' : isList ? 'list-item' : format,
    };
  }

  Transforms.setNodes<SlateElement>(editor, newProperties);

  if (!isActive && isList) {
    const block = { type: format, children: [] };
    Transforms.wrapNodes(editor, block);
  }
};

const isLinkActive = (editor: Editor) => {
  const [link] = Editor.nodes(editor, {
    match: n =>
      !Editor.isEditor(n) && SlateElement.isElement(n) && n.type === 'link',
  });
  return !!link;
};

const insertLink = (editor: Editor, url: string) => {
  if (isLinkActive(editor)) {
    unwrapLink(editor);
  }

  const { selection } = editor;
  const isCollapsed = selection && Range.isCollapsed(selection);
  const link: SlateElement = {
    type: 'link',
    url,
    children: isCollapsed ? [{ text: url }] : [],
  };

  if (isCollapsed) {
    Transforms.insertNodes(editor, link);
  } else {
    Transforms.wrapNodes(editor, link, { split: true });
    Transforms.collapse(editor, { edge: 'end' });
  }
};

const unwrapLink = (editor: Editor) => {
  Transforms.unwrapNodes(editor, {
    match: n =>
      !Editor.isEditor(n) && SlateElement.isElement(n) && n.type === 'link',
  });
};

const insertImage = (editor: Editor, url: string) => {
  const image: SlateElement = { type: 'image', url, children: [{ text: '' }] };
  Transforms.insertNodes(editor, image);
};

export default RichTextEditor;
