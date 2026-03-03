/**
 * Work center document - represents a production line, machine, or work area
 */
export interface WorkCenterDocument {
  docId: string;
  docType: 'workCenter';
  data: {
    name: string;
  };
}
