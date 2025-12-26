
import { FlatHierarchyEntry, HierarchyNode } from "../types";

export const mergeHierarchies = (entries: FlatHierarchyEntry[]): FlatHierarchyEntry[] => {
  const uniqueEntries = new Map<string, FlatHierarchyEntry>();

  entries.forEach(entry => {
    // We use Full_Path as the unique identifier to avoid duplicates across batches
    if (!uniqueEntries.has(entry.Full_Path)) {
      uniqueEntries.set(entry.Full_Path, entry);
    }
  });

  return Array.from(uniqueEntries.values()).sort((a, b) => {
    // Sort by level then by full path for better readability
    if (a.Level !== b.Level) return a.Level - b.Level;
    return a.Full_Path.localeCompare(b.Full_Path);
  });
};

export const buildTree = (entries: FlatHierarchyEntry[]): HierarchyNode[] => {
  const nodeMap = new Map<string, HierarchyNode>();
  const roots: HierarchyNode[] = [];

  // Sort entries to process parents before children if possible
  const sortedEntries = [...entries].sort((a, b) => a.Level - b.Level);

  sortedEntries.forEach(entry => {
    const node: HierarchyNode = {
      name: entry.Node_Name,
      level: entry.Level,
      parentName: entry.Parent_Node === "None" ? null : entry.Parent_Node,
      fullPath: entry.Full_Path,
      children: [],
    };

    nodeMap.set(entry.Full_Path, node);

    if (entry.Level === 0 || entry.Parent_Node === "None") {
      roots.push(node);
    } else {
      // Find parent by looking at the parent's full path
      // Full Path of parent is usually the Full Path minus the current node part
      const pathParts = entry.Full_Path.split(' > ');
      pathParts.pop();
      const parentPath = pathParts.join(' > ');
      
      const parentNode = nodeMap.get(parentPath);
      if (parentNode) {
        parentNode.children.push(node);
      } else {
        // Fallback: search by name if path logic fails (less reliable)
        const possibleParent = Array.from(nodeMap.values()).find(n => n.name === entry.Parent_Node);
        if (possibleParent) {
          possibleParent.children.push(node);
        } else {
          // If parent not found yet, it might be a root fragment we found
          roots.push(node);
        }
      }
    }
  });

  return roots;
};

export const convertToCSV = (entries: FlatHierarchyEntry[]): string => {
  const header = "Level,Parent_Node,Node_Name,Full_Path";
  const rows = entries.map(e => 
    `${e.Level},"${e.Parent_Node}","${e.Node_Name}","${e.Full_Path}"`
  );
  return [header, ...rows].join("\n");
};
