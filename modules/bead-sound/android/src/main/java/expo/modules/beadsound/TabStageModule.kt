package expo.modules.beadsound

import android.content.Context
import expo.modules.kotlin.AppContext
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.views.ExpoView

// Holds the five tab pages (src/components/TabPages.js). React Native's own box draws every
// lifted child in a pass of its own, so a page could never come in front of the pages after it:
// going from a tab to one on its left, the new page opened unseen behind the old one. This is
// Android's plain box, where the lifted page is drawn last whatever its place.
class TabStage(context: Context, appContext: AppContext) : ExpoView(context, appContext)

class TabStageModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("TabStage")

    View(TabStage::class) {}
  }
}
