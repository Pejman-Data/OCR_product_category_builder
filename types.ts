
export interface HierarchyNode {
  name: string;
  level: number;
  parentName: string | null;
  fullPath: string;
  children: HierarchyNode[];
}

export interface FlatHierarchyEntry {
  Level: number;
  Parent_Node: string | "None";
  Node_Name: string;
  Full_Path: string;
}

export interface ProcessingBatch {
  id: string;
  images: string[]; // Base64 strings
  status: 'pending' | 'processing' | 'completed' | 'error';
  result?: FlatHierarchyEntry[];
  error?: string;
}

export type AppStatus = 'idle' | 'processing' | 'completed' | 'error';
