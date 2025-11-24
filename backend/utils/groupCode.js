// Generate a unique 6-digit group code
export const generateGroupCode = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

