const SCRIPT = /<(script|style)\b[\s\S]?<\/\1\s>/gi;
const TAG = /<\/?[a-zA-Z!][^>]*>/g; 
const KONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

const bersihTeks = (nilai, { maks = 2000, multiline = false } = {}) => {
  
};


