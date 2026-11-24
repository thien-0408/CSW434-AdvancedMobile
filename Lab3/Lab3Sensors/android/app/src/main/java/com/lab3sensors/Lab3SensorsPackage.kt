
package com.lab3sensors

import com.facebook.react.BaseReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.module.model.ReactModuleInfo
import com.facebook.react.module.model.ReactModuleInfoProvider

class Lab3SensorsPackage : BaseReactPackage() {

    override fun getModule(
        name: String,
        reactContext: ReactApplicationContext
    ): NativeModule? {

        if (name == Lab3SensorsModule.NAME) {
            return Lab3SensorsModule(reactContext)
        }

        return null
    }

    override fun getReactModuleInfoProvider() =
        ReactModuleInfoProvider {
            mapOf(
                Lab3SensorsModule.NAME to ReactModuleInfo(
                    name = Lab3SensorsModule.NAME,
                    className = Lab3SensorsModule.NAME,
                    canOverrideExistingModule = false,
                    needsEagerInit = false,
                    isCxxModule = false,
                    isTurboModule = true
                )
            )
        }
}
