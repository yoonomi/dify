// components/Skeleton/index.tsx
import { View } from '@tarojs/components'
import './index.scss'

export function LoanFormSkeleton() {
    return (
        <View className='skeleton-container'>
            <View className='skeleton-header shimmer' />
            <View className='skeleton-section'>
                <View className='skeleton-label shimmer' />
                <View className='skeleton-field shimmer' />
            </View>
            <View className='skeleton-section'>
                <View className='skeleton-label shimmer' />
                <View className='skeleton-field shimmer' />
            </View>
            <View className='skeleton-section'>
                <View className='skeleton-label shimmer' />
                <View className='skeleton-field shimmer' />
            </View>
            <View className='skeleton-button shimmer' />
        </View>
    )
}

export function LoanResultSkeleton() {
    return (
        <View className='skeleton-container skeleton-result'>
            <View className='skeleton-title shimmer' />
            <View className='skeleton-amount shimmer' />
            <View className='skeleton-tips shimmer' />
            <View className='skeleton-button shimmer' />
        </View>
    )
}

export function ChatSkeleton() {
    return (
        <View className='skeleton-container skeleton-chat'>
            <View className='skeleton-bubble assistant shimmer' />
            <View className='skeleton-bubble user shimmer' />
            <View className='skeleton-bubble assistant shimmer' />
        </View>
    )
}
