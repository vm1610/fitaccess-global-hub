// Type declarations for third-party packages that ship without TypeScript types.

declare module "react-native-qrcode-svg" {
  import { Component } from "react";
  import { StyleProp, ViewStyle } from "react-native";

  export interface QRCodeProps {
    value: string;
    size?: number;
    color?: string;
    backgroundColor?: string;
    logo?: { uri: string } | number;
    logoSize?: number;
    logoBackgroundColor?: string;
    logoMargin?: number;
    logoBorderRadius?: number;
    quietZone?: number;
    enableLinearGradient?: boolean;
    linearGradient?: string[];
    gradientDirection?: string[];
    ecl?: "L" | "M" | "Q" | "H";
    getRef?: (ref: unknown) => void;
    onError?: (error: Error) => void;
    style?: StyleProp<ViewStyle>;
  }

  export default class QRCode extends Component<QRCodeProps> {}
}
