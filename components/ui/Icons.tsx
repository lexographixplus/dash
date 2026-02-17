import React from 'react';
import { 
  Mail, Layout, Github, PenTool, CheckSquare, 
  Terminal, FileText, Calendar, Code, Briefcase, 
  Globe, Server, Database, MessageSquare, 
  Folder, User, Settings, Bell, Search, Plus, Trash2, ExternalLink
} from 'lucide-react';

export const IconMap: Record<string, React.ElementType> = {
  Mail, Layout, Github, PenTool, CheckSquare, 
  Terminal, FileText, Calendar, Code, Briefcase, 
  Globe, Server, Database, MessageSquare, Folder,
  User, Settings, Bell, Search, Plus, Trash2, ExternalLink
};

interface IconProps {
  name: string;
  className?: string;
  size?: number;
}

export const DynamicIcon: React.FC<IconProps> = ({ name, className, size = 20 }) => {
  const IconComponent = IconMap[name] || Globe;
  return <IconComponent className={className} size={size} />;
};

export const AVAILABLE_ICONS = Object.keys(IconMap);