import React from 'react';
import { View, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';
import type { VehicleData } from '../types';
import { sedanUri, suvUri, coupeUri } from './vehicleModelData';

const SUV_KEYWORDS = ['suv', 'rav4', 'tucson', 'crv', 'cr-v', 'tiguan', 'x5',
  'cherokee', 'pilot', 'highlander', 'forester', 'outback', 'ecosport',
  'compass', 'renegade', 'cayenne', 'macan', 'urus', 'defender',
  'discovery', 'evoque', 'sport', 'blazer', 'traverse', 'montero',
  'fortuner', 'pajero', 'sportage', 'sorento', 'santa fe', 'creta',
  'seltos', 'duster', 'captur'];

const COUPE_KEYWORDS = ['mustang', 'camaro', 'challenger', 'supra', 'gt86',
  '86', 'brz', 'cayman', '911', 'corvette', 'ferrari', 'lamborghini',
  'mclaren', '718', 'abarth', 'coupe'];

function getModelUri(vehicle: VehicleData): string {
  const combined = `${vehicle.brand} ${vehicle.model}`.toLowerCase();
  if (SUV_KEYWORDS.some((k) => combined.includes(k))) return suvUri;
  if (COUPE_KEYWORDS.some((k) => combined.includes(k))) return coupeUri;
  return sedanUri;
}

function buildHtml(modelUri: string): string {
  return `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <script type="module" src="https://ajax.googleapis.com/ajax/libs/model-viewer/3.5.0/model-viewer.min.js"></script>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { background: transparent; overflow: hidden; }
    model-viewer {
      width: 100vw;
      height: 100vh;
      background-color: transparent;
      --poster-color: transparent;
    }
  </style>
</head>
<body>
  <model-viewer
    src="${modelUri}"
    auto-rotate
    auto-rotate-delay="1000"
    rotation-per-second="20deg"
    camera-controls
    disable-zoom
    shadow-intensity="0.4"
    shadow-softness="1"
    exposure="0.9"
  ></model-viewer>
</body>
</html>`;
}

interface Props {
  vehicleData: VehicleData;
  height?: number;
}

export function VehicleModel3D({ vehicleData, height = 130 }: Props) {
  const html = buildHtml(getModelUri(vehicleData));

  return (
    <View style={[styles.container, { height }]}>
      <WebView
        source={{ html }}
        style={styles.webview}
        scrollEnabled={false}
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        originWhitelist={['*']}
        backgroundColor="transparent"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    overflow: 'hidden',
    borderRadius: 12,
  },
  webview: {
    flex: 1,
    backgroundColor: 'transparent',
  },
});
