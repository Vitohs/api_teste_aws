export class Product {
    public id!: number
    public name!: string
    public price!: number
    public stock!: number
    public description!: string
    public active!: boolean
    public createdAt!: Date
    public deletedAt?: Date
}