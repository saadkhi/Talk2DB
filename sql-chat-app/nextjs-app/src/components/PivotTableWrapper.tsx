"use client";
import React, { useState } from 'react';
import PivotTableUI from 'react-pivottable/PivotTableUI';
import type { PivotTableUIProps } from 'react-pivottable/PivotTableUI';
import 'react-pivottable/pivottable.css';
import createPlotlyRenderers from 'react-pivottable/PlotlyRenderers';
import Plot from 'react-plotly.js';
import type { DataRow } from "@/lib/dataTypes";

const PlotlyRenderers = createPlotlyRenderers(Plot);

export default function PivotTableWrapper({ data }: { data: DataRow[] }) {
    const [state, setState] = useState<Partial<PivotTableUIProps>>({});

    if (!data || data.length === 0) return <div>No data for pivot table</div>;

    const columns = Object.keys(data[0]);
    const pivotData = [columns, ...data.map(row => columns.map(column => String(row[column] ?? "")))];

    return (
        <div style={{ overflowX: 'auto', background: '#fff', borderRadius: '8px', padding: '10px' }}>
            <PivotTableUI
                data={pivotData}
                onChange={s => setState(s)}
                renderers={Object.assign({}, PlotlyRenderers)}
                {...state}
            />
        </div>
    );
}
