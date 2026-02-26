import { useEffect, useState } from 'react';
import ReactECharts from 'echarts-for-react';

export default function ChartRenderer({ chart }: { chart: any }) {
    const [options, setOptions] = useState<any>(null);

    useEffect(() => {
        if (!chart) return;

        // Fetch data based on the dataset
        fetch(`/api/datasets/${chart.datasetId}/query`, { method: 'POST' })
            .then(res => res.json())
            .then(resData => {
                if (!resData.data) return;

                const data = resData.data;
                let p: any = {};
                try { p = JSON.parse(chart.params); } catch (e) { }
                const xAxis = p.xAxis;
                const yAxis = p.yAxis;

                if (!xAxis || !yAxis) return;

                let opts: any = {
                    tooltip: { trigger: 'axis' },
                    xAxis: {
                        type: 'category',
                        data: data.map((row: any) => row[xAxis]),
                    },
                    yAxis: { type: 'value' },
                    series: [
                        {
                            data: data.map((row: any) => row[yAxis]),
                            type: chart.vizType,
                            smooth: chart.vizType === 'line',
                            label: { show: chart.vizType === 'pie', formatter: '{b}: {c}' }
                        },
                    ],
                };

                if (chart.vizType === 'pie') {
                    opts = {
                        tooltip: { trigger: 'item' },
                        series: [
                            {
                                type: 'pie',
                                radius: '50%',
                                data: data.map((row: any) => ({ name: String(row[xAxis]), value: Number(row[yAxis]) })),
                            }
                        ]
                    };
                }

                // Ensure chart name is shown
                opts.title = { text: chart.name, left: 'center', textStyle: { fontSize: 14, fontWeight: 'normal', color: 'var(--foreground)' } };
                opts.grid = { left: '3%', right: '4%', bottom: '3%', containLabel: true };

                setOptions(opts);
            })
            .catch(console.error);
    }, [chart]);

    if (!options) {
        return <div style={{ height: '100%', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>Loading...</div>;
    }

    return <ReactECharts option={options} style={{ height: '100%', width: '100%' }} />;
}
