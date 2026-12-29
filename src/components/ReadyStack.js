// The library's own stack of pages, with one difference: a page never changes its place
// (see readyOrder.js). In the browser there is nothing to gain, so there it is left as it is.
import React, { useMemo } from "react";
import { Platform } from "react-native";
import { StackRouter, createNavigatorFactory, useNavigationBuilder } from "@react-navigation/native";
import { NativeStackView, createNativeStackNavigator } from "@react-navigation/native-stack";
import { getOrder, keepOrder, setOrder } from "../readyOrder";

export function inPlace(state) {
  const list = keepOrder(getOrder(), state.routes, state.preloadedRoutes);
  setOrder(list);
  const routes = [...state.routes];
  routes.concat = () => list; // how the library puts its list together
  return { ...state, routes, index: list.findIndex((r) => r.key === state.routes[state.index].key) };
}

function ReadyStack({ initialRouteName, children, screenOptions, ...rest }) {
  const { state, describe, descriptors, navigation, NavigationContent } = useNavigationBuilder(StackRouter, { initialRouteName, children, screenOptions });
  const shown = useMemo(() => inPlace(state), [state]);
  return (
    <NavigationContent>
      <NativeStackView {...rest} state={shown} navigation={navigation} descriptors={descriptors} describe={describe} />
    </NavigationContent>
  );
}

export const createReadyStack = Platform.OS === "web" ? createNativeStackNavigator : createNavigatorFactory(ReadyStack);
