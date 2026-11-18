"use client";

import {
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
} from "@/components/ui/chart";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";

interface PropsData {
    month: string;
    revenue: number;
}

interface PropsLineChart {
    data: PropsData[];
    currency: string;
}

export default function LineChartComp({ data, currency }: PropsLineChart) {
    const chartConfig = {
        revenue: {
            label: "Revenue",
            color: "#df6035",
        },
    };

    return (
        <div className="rounded-xl line-chart p-2 ">
            <h1 className="font-medium">Yearly report</h1>
            <ChartContainer config={chartConfig} className="p-2 h-[95%] w-full">
                <AreaChart accessibilityLayer data={data}>
                    <CartesianGrid strokeDasharray="3,3" />
                    <defs>
                        <linearGradient
                            id="colorLine"
                            x1={0}
                            y1={0}
                            x2={0}
                            y2={1}
                        >
                            <stop
                                offset="5%"
                                stopColor="var(--color-secondary)"
                                stopOpacity={0.8}
                            />
                            <stop
                                offset="95%"
                                stopColor="var(--color-secondary)"
                                stopOpacity={0}
                            />
                        </linearGradient>
                    </defs>
                    <Area
                        type="monotone"
                        dataKey="revenue"
                        fill="url(#colorLine)"
                    />
                    <ChartTooltip
                        cursor={{ fill: "rgba(255,255,255,0.05)" }}
                        formatter={(value) =>
                            new Intl.NumberFormat("en-US", {
                                style: "currency",
                                currency,
                            }).format(Number(value))
                        }
                        content={
                            <ChartTooltipContent
                                indicator="dot"
                                className="bg-card"
                            />
                        }
                    />
                    <XAxis
                        dataKey="month"
                        tickLine={false}
                        height={15}
                        axisLine={false}
                    />
                    <YAxis
                        dataKey="revenue"
                        tickLine={false}
                        width={15}
                        axisLine={false}
                    />
                </AreaChart>
            </ChartContainer>
        </div>
    );
}
