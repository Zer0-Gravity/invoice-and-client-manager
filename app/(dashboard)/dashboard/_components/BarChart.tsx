"use client";

import {
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
} from "@/components/ui/chart";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

interface PropsData {
    data: { status: string; value: number }[];
}

export default function BarChartComp({ data }: PropsData) {
    const chartConfig = {
        paid: { status: "Paid", color: "#6f6fe8" },
        sent: { status: "Sent", color: "#54c5ae" },
        overdue: { status: "Overdue", color: "#ff8f85" },
    };

    return (
        <div className="rounded-xl pie p-2">
            <h1 className="font-medium">Status report</h1>
            <ChartContainer
                config={chartConfig}
                className="p-3 h-[95%] w-full "
            >
                <BarChart data={data}>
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

                    <Bar
                        dataKey="value"
                        fill="url(#colorLine)"
                        radius={5}
                        width={20}
                    />
                    <YAxis
                        dataKey="value"
                        width={15}
                        tickLine={false}
                        axisLine={false}
                    />
                    <XAxis
                        dataKey="status"
                        height={15}
                        tickLine={false}
                        axisLine={false}
                    />
                    <ChartTooltip
                        cursor={{ fill: "rgba(255,255,255,0.05)" }}
                        content={
                            <ChartTooltipContent
                                indicator="dot"
                                className="bg-card text-foreground"
                            />
                        }
                    />
                </BarChart>
            </ChartContainer>
        </div>
    );
}
