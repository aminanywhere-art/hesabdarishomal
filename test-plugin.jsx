import React from 'react';
import { renderToString } from 'react-dom/server';
import DatePicker from 'react-multi-date-picker';

function CustomPlugin({ DatePicker: DP, handleChange }) {
  // DP is the DatePicker instance
  return <div id="custom-plugin">Plugin</div>;
}

const html = renderToString(<DatePicker plugins={[<CustomPlugin />]} />);
console.log(html.includes('custom-plugin'));
