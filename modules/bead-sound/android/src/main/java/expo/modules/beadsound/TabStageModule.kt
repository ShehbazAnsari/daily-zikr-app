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
//
// ExpoView is a LinearLayout, which lays its children out in a row. Whenever Android arranged
// this box again, it put the first page in its place and every other one beside it, off the
// screen: Quran, Duas and Mothers came up empty. Where a page lies is React Native's to say,
// so here neither measuring nor laying out touches the pages.
class TabStage(context: Context, appContext: AppContext) : ExpoView(context, appContext) {
  override fun onMeasure(widthMeasureSpec: Int, heightMeasureSpec: Int) =
    setMeasuredDimension(MeasureSpec.getSize(widthMeasureSpec), MeasureSpec.getSize(heightMeasureSpec))

  override fun onLayout(changed: Boolean, l: Int, t: Int, r: Int, b: Int) = Unit
}

class TabStageModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("TabStage")

    View(TabStage::class) {}
  }
}
