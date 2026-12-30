import React from 'react';

const Loader = () => {
  return (
    <span
      role="status"
      aria-label="Saving"
      className="size-4 animate-spin rounded-full border-2  border-white/40 border-t-white"
    />
  );
}

export default Loader;
