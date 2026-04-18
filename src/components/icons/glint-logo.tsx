import * as React from 'react';

const GlintLogo = (props: React.SVGProps<SVGSVGElement>) => (
  <svg width="32" height="32" viewBox="0 0 100 100" {...props}>
    <g>
      <path
        fill="currentColor"
        d="M50,10A40,40,0,1,0,90,50,40,40,0,0,0,50,10ZM72.2,65.5,58,51.3A19.8,19.8,0,1,1,65.5,40.2l14.2,14.2a5,5,0,0,1,0,7.1A5,5,0,0,1,72.2,65.5Z"
      />
      <circle fill="currentColor" cx="50" cy="42" r="8" />
    </g>
  </svg>
);

export default GlintLogo;
