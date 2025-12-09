import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

import React from 'react'

type KpicardProps={
    title: string
    value: string
    color?: string
    buttonText: string
}
export default function Kpicard( {title, value, color, buttonText }: KpicardProps) {
  return (
    <div>
    <Card className={`w-auto shadow-lg ${
    color === "red" ? "bg-red-700" :
    color === "blue" ? "bg-blue-700" :
    color === "green" ? "bg-green-700" :
    "bg-gray-700"
  }`}>
            
      <CardHeader>
        <CardTitle>${title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground">
            ${value}
        </p>
        <div className="mt-4">${buttonText}</div>
      </CardContent>
    </Card>
    </div>
  )
}
