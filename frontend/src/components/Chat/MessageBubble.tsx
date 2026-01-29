import React from 'react';
import { Message } from '../../api/client';

interface MessageBubbleProps {
  message: Message;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.role === 'user';
  
  return (
    <div className={`message message--${message.role}`}>
      <div className="message__avatar">
        {isUser ? getInitials('You') : '🤖'}
      </div>
      <div>
        <div className="message__content">
          {formatContent(message.content)}
        </div>
        <div className="message__meta">
          {formatTime(message.timestamp)}
        </div>
      </div>
    </div>
  );
};

function getInitials(name: string): string {
  return name
    .split(' ')
    .map(part => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function formatTime(timestamp: string): string {
  const date = new Date(timestamp);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formatContent(content: string): React.ReactNode {
  // Simple markdown-like formatting
  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];
  
  let inList = false;
  let listItems: string[] = [];
  
  lines.forEach((line, index) => {
    // Headers
    if (line.startsWith('## ')) {
      if (inList) {
        elements.push(<ul key={`list-${index}`}>{listItems.map((item, i) => <li key={i}>{item}</li>)}</ul>);
        listItems = [];
        inList = false;
      }
      elements.push(<h2 key={index}>{line.slice(3)}</h2>);
      return;
    }
    
    if (line.startsWith('### ')) {
      if (inList) {
        elements.push(<ul key={`list-${index}`}>{listItems.map((item, i) => <li key={i}>{item}</li>)}</ul>);
        listItems = [];
        inList = false;
      }
      elements.push(<h3 key={index}>{line.slice(4)}</h3>);
      return;
    }
    
    // List items
    if (line.startsWith('- ') || line.startsWith('* ')) {
      inList = true;
      listItems.push(line.slice(2));
      return;
    }
    
    // End of list
    if (inList && line.trim() === '') {
      elements.push(<ul key={`list-${index}`}>{listItems.map((item, i) => <li key={i}>{formatInlineStyles(item)}</li>)}</ul>);
      listItems = [];
      inList = false;
      return;
    }
    
    // Regular paragraph
    if (line.trim()) {
      if (inList) {
        elements.push(<ul key={`list-${index}`}>{listItems.map((item, i) => <li key={i}>{formatInlineStyles(item)}</li>)}</ul>);
        listItems = [];
        inList = false;
      }
      elements.push(<p key={index}>{formatInlineStyles(line)}</p>);
    }
  });
  
  // Handle any remaining list
  if (inList && listItems.length > 0) {
    elements.push(<ul key="list-final">{listItems.map((item, i) => <li key={i}>{formatInlineStyles(item)}</li>)}</ul>);
  }
  
  return elements.length > 0 ? elements : content;
}

function formatInlineStyles(text: string): React.ReactNode {
  // Bold: **text** or *text*
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return <em key={i}>{part.slice(1, -1)}</em>;
    }
    return part;
  });
}
