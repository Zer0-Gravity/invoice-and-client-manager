import {
    Document,
    Font,
    Image,
    Page,
    StyleSheet,
    Text,
    View,
} from "@react-pdf/renderer";
import { InvoiceData } from "./InvoiceDetail";
import { formatInvoice, formattedNumber } from "@/utils/helpers";
import { authClient } from "@/lib/auth-client";
import { format } from "date-fns";

interface PdfProps {
    invoiceDb: InvoiceData;
}

export default function MyDocument({ invoiceDb }: PdfProps) {
    const { data: user } = authClient.useSession();

    if (!user) return;

    const pdfColors = {
        primary: "#df6035",
        secondary: "#2f4b79",
        foreground: "#333333",
        muted: "#6b7280",
        card: "#e8ebed",
    };

    Font.register({
        family: "Inter",
        fonts: [
            { src: "/fonts/Inter_18pt-Bold.ttf", fontWeight: 700 },
            { src: "/fonts/Inter_18pt-Medium.ttf", fontWeight: 500 },
            { src: "/fonts/Inter_18pt-Regular.ttf", fontWeight: 400 },
        ],
    });

    const styles = StyleSheet.create({
        table: { marginVertical: 10 },
        header: {
            flexDirection: "row",
            backgroundColor: pdfColors.secondary,
            paddingVertical: 6,
            paddingHorizontal: 8,
            borderTopLeftRadius: 5,
            borderTopRightRadius: 5,
        },
        cell: {
            flexDirection: "row",
            backgroundColor: pdfColors.card,
            paddingVertical: 6,
            paddingHorizontal: 8,
            borderBottomLeftRadius: 5,
            borderBottomRightRadius: 5,
        },
        headerText: { fontSize: 12, color: "#fff", fontWeight: 500 },
        cellText: { fontSize: 12 },
        colDetail: { flex: 3, textAlign: "left" },
        colQty: { flex: 1, textAlign: "right" },
        colPrice: { flex: 1, textAlign: "right" },
        colTotal: { flex: 1, textAlign: "right" },
        textHeader: { fontSize: 14, fontWeight: 700 },
        textMuted: { fontSize: 12, color: pdfColors.muted, fontWeight: 400 },
        spaceBetween: { flexDirection: "row", justifyContent: "space-between" },
        priceDetail: { fontSize: 12, color: pdfColors.muted },
    });

    const discountAmount =
        invoiceDb.subTotal * (Number(invoiceDb.discount) / 100);
    const discountedPrice = invoiceDb.subTotal - discountAmount;
    const taxAmount = discountedPrice * (Number(invoiceDb.tax) / 100);

    return (
        <Document>
            <Page
                size="A4"
                orientation="portrait"
                style={{ padding: 40, width: 552 }}
            >
                {/* Sender Detail */}
                <View style={[styles.spaceBetween, { marginBottom: 10 }]}>
                    <View
                        style={{
                            flexDirection: "row",
                            gap: 10,
                        }}
                    >
                        {user.user.image && (
                            // eslint-disable-next-line jsx-a11y/alt-text
                            <Image
                                src={user.user.image}
                                style={{
                                    width: 40,
                                    height: 40,
                                    borderRadius: 100,
                                }}
                            />
                        )}
                        <View style={{ flexDirection: "column", gap: 5 }}>
                            <Text style={styles.textHeader}>
                                Invoice number
                            </Text>
                            <Text style={styles.textMuted}>
                                {formatInvoice(invoiceDb.number)}
                            </Text>
                        </View>
                    </View>

                    <View
                        style={{
                            flexDirection: "row",
                            gap: 8,
                        }}
                    >
                        <View>
                            <Text
                                style={{ fontSize: 12, color: pdfColors.muted }}
                            >
                                Contact Person
                            </Text>
                        </View>
                        <View style={{ flexDirection: "column", gap: 5 }}>
                            <Text
                                style={styles.textHeader}
                            >{`${user.user.firstName} ${user.user.lastName}`}</Text>
                            <Text style={styles.textMuted}>
                                {user.user.email}
                            </Text>
                        </View>
                    </View>
                </View>

                <View
                    style={{
                        height: 2,
                        width: "100%",
                        backgroundColor: pdfColors.primary,
                        borderRadius: 50,
                    }}
                />

                {/* Bill Detail */}
                <View style={[styles.spaceBetween, { marginVertical: 20 }]}>
                    <View style={{ flexDirection: "column", gap: 5 }}>
                        <Text
                            style={{
                                fontSize: 10,
                                fontWeight: 500,
                                color: pdfColors.muted,
                            }}
                        >
                            Billed to
                        </Text>
                        <Text style={styles.textHeader}>
                            {invoiceDb.clientName}
                        </Text>
                        <Text style={styles.textMuted}>
                            {invoiceDb.clientEmail}
                        </Text>
                        <Text style={styles.textMuted}>
                            {invoiceDb.clientAddress}
                        </Text>
                    </View>
                    <View style={{ flexDirection: "column", gap: 5 }}>
                        <Text
                            style={{
                                fontSize: 12,
                                fontWeight: 500,
                                color: pdfColors.muted,
                            }}
                        >
                            Bill from
                        </Text>
                        <Text style={styles.textHeader}>
                            {user.user.businessName ?? "-"}
                        </Text>
                    </View>
                </View>

                {/* Date Detail */}
                <View style={styles.spaceBetween}>
                    <View style={{ flexDirection: "row", gap: 5 }}>
                        <Text style={styles.textMuted}>Due date:</Text>
                        <Text style={{ fontWeight: 500, fontSize: 12 }}>
                            {format(invoiceDb.dueDate, "PPP")}
                        </Text>
                    </View>
                    <View style={{ flexDirection: "row", gap: 5 }}>
                        <Text style={styles.textMuted}>Issued date:</Text>
                        <Text style={{ fontWeight: 500, fontSize: 12 }}>
                            {format(invoiceDb.issueDate, "PPP")}
                        </Text>
                    </View>
                </View>

                {/* Table */}
                <View style={styles.table}>
                    <View style={styles.header}>
                        <Text style={[styles.headerText, styles.colDetail]}>
                            Detail
                        </Text>
                        <Text style={[styles.headerText, styles.colQty]}>
                            Qty
                        </Text>
                        <Text style={[styles.headerText, styles.colPrice]}>
                            Price
                        </Text>
                        <Text style={[styles.headerText, styles.colTotal]}>
                            Total
                        </Text>
                    </View>
                    {invoiceDb.items.map((item) => (
                        <View key={item.id} wrap={false} style={styles.cell}>
                            <Text style={[styles.cellText, styles.colDetail]}>
                                {item.detail}
                            </Text>
                            <Text style={[styles.cellText, styles.colQty]}>
                                {item.quantity}
                            </Text>
                            <Text style={[styles.cellText, styles.colPrice]}>
                                {formattedNumber(
                                    item.price,
                                    invoiceDb.currency,
                                )}
                            </Text>
                            <Text style={[styles.cellText, styles.colTotal]}>
                                {formattedNumber(
                                    item.total,
                                    invoiceDb.currency,
                                )}
                            </Text>
                        </View>
                    ))}
                    <View style={{ textAlign: "center", marginTop: 10 }}>
                        <Text style={{ fontSize: 12 }}>
                            A list of your order detail
                        </Text>
                    </View>
                </View>
                <View
                    style={{
                        alignItems: "flex-end",
                    }}
                >
                    <View
                        style={{
                            flexDirection: "column",
                            gap: 5,
                            width: 200,
                        }}
                    >
                        <View style={styles.spaceBetween}>
                            <Text style={styles.priceDetail}>SubTotal</Text>
                            <Text style={styles.priceDetail}>
                                {formattedNumber(
                                    invoiceDb.subTotal,
                                    invoiceDb.currency,
                                )}
                            </Text>
                        </View>
                        <View style={styles.spaceBetween}>
                            <Text
                                style={styles.priceDetail}
                            >{`Discount (${invoiceDb.discount}%)`}</Text>
                            <Text style={styles.priceDetail}>
                                {formattedNumber(
                                    discountAmount,
                                    invoiceDb.currency,
                                )}
                            </Text>
                        </View>
                        <View style={styles.spaceBetween}>
                            <Text
                                style={styles.priceDetail}
                            >{`Tax (${invoiceDb.tax}%)`}</Text>
                            <Text style={styles.priceDetail}>
                                {formattedNumber(taxAmount, invoiceDb.currency)}
                            </Text>
                        </View>
                        <View
                            style={{
                                height: 2,
                                width: "100%",
                                backgroundColor: pdfColors.secondary,
                                borderRadius: 50,
                            }}
                        />
                        <View style={styles.spaceBetween}>
                            <Text style={{ fontSize: 12 }}>SubTotal</Text>
                            <Text style={{ fontSize: 12 }}>
                                {formattedNumber(
                                    invoiceDb.total,
                                    invoiceDb.currency,
                                )}
                            </Text>
                        </View>
                    </View>
                </View>

                <View
                    style={{
                        height: 2,
                        width: "100%",
                        backgroundColor: pdfColors.primary,
                        borderRadius: 50,
                        marginVertical: 20,
                    }}
                />

                <View style={{ flexDirection: "column", gap: 5 }}>
                    <Text style={{ fontSize: 12 }}>Additional note: </Text>
                    <View
                        style={{
                            width: "100%",
                            padding: 8,
                            borderRadius: 5,
                            backgroundColor: pdfColors.card,
                        }}
                    >
                        <Text style={{ fontSize: 12 }}>{invoiceDb.notes}</Text>
                    </View>
                </View>
            </Page>
        </Document>
    );
}
