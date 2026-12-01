from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user, require_role
from app.models.user import User
from app.models.restaurant import Restaurant
from app.schemas.order import (
    OrderCreate, OrderResponse, OrderStatusUpdate,
    OrderItemResponse, MenuItemInOrder, CustomerInOrder, RestaurantInOrder
)
from app.services import order_service
from app.exceptions import ResourceNotFound


router = APIRouter(
    prefix="/orders",
    tags=["Orders"]
)



@router.post(
    "/",
    response_model=OrderResponse,
    status_code=status.HTTP_201_CREATED
)
def create_order(
    order_data: OrderCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("customer"))
):
    return order_service.create_order(
        db,
        current_user.id,
        order_data
    )



@router.get("/", response_model=list[OrderResponse])
def list_orders(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=10, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role == "admin":
        orders = order_service.get_orders(
            db, skip=skip, limit=limit
        )
        # Explicitly create response with nested data
        return [
            OrderResponse(
                id=order.id,
                customer_id=order.customer_id,
                restaurant_id=order.restaurant_id,
                total_amount=order.total_amount,
                status=order.status,
                created_at=order.created_at,
                items=[
                    OrderItemResponse(
                        id=item.id,
                        menu_item_id=item.menu_item_id,
                        quantity=item.quantity,
                        unit_price=item.unit_price,
                        menu_item=MenuItemInOrder(
                            id=item.menu_item.id,
                            name=item.menu_item.name
                        ) if item.menu_item else None
                    )
                    for item in order.items
                ],
                customer=CustomerInOrder(
                    id=order.customer.id,
                    username=order.customer.username,
                    email=order.customer.email
                ) if order.customer else None,
                restaurant=RestaurantInOrder(
                    id=order.restaurant.id,
                    name=order.restaurant.name,
                    cuisine=order.restaurant.cuisine,
                    address=order.restaurant.address
                ) if order.restaurant else None
            )
            for order in orders
        ]

    if current_user.role == "customer":
        orders = order_service.get_orders(
            db,
            customer_id=current_user.id,
            skip=skip,
            limit=limit
        )
        return [
            OrderResponse(
                id=order.id,
                customer_id=order.customer_id,
                restaurant_id=order.restaurant_id,
                total_amount=order.total_amount,
                status=order.status,
                created_at=order.created_at,
                items=[
                    OrderItemResponse(
                        id=item.id,
                        menu_item_id=item.menu_item_id,
                        quantity=item.quantity,
                        unit_price=item.unit_price,
                        menu_item=MenuItemInOrder(
                            id=item.menu_item.id,
                            name=item.menu_item.name
                        ) if item.menu_item else None
                    )
                    for item in order.items
                ],
                customer=CustomerInOrder(
                    id=order.customer.id,
                    username=order.customer.username,
                    email=order.customer.email
                ) if order.customer else None,
                restaurant=RestaurantInOrder(
                    id=order.restaurant.id,
                    name=order.restaurant.name,
                    cuisine=order.restaurant.cuisine,
                    address=order.restaurant.address
                ) if order.restaurant else None
            )
            for order in orders
        ]

    if current_user.role == "restaurant_owner":
        restaurant_ids = [
            restaurant.id
            for restaurant in db.query(Restaurant.id).filter(
                Restaurant.owner_id == current_user.id
            ).all()
        ]

        orders = order_service.get_orders(
            db,
            restaurant_ids=restaurant_ids,
            skip=skip,
            limit=limit
        )


        with open('/tmp/order_debug.txt', 'w') as f:
            f.write(f"Total orders: {len(orders)}\n")
            for order in orders:
                f.write(f"\nOrder {order.id}:\n")
                f.write(f"  customer: {order.customer}\n")
                f.write(f"  restaurant: {order.restaurant}\n")
                f.write(f"  items: {len(order.items)}\n")
                if order.items and order.items[0].menu_item:
                    f.write(f"  first item name: {order.items[0].menu_item.name}\n")

        result = []
        for order in orders:
            try:
                order_response = OrderResponse(
                    id=order.id,
                    customer_id=order.customer_id,
                    restaurant_id=order.restaurant_id,
                    total_amount=order.total_amount,
                    status=order.status,
                    created_at=order.created_at,
                    items=[
                        OrderItemResponse(
                            id=item.id,
                            menu_item_id=item.menu_item_id,
                            quantity=item.quantity,
                            unit_price=item.unit_price,
                            menu_item=MenuItemInOrder(
                                id=item.menu_item.id,
                                name=item.menu_item.name
                            ) if item.menu_item else None
                        )
                        for item in order.items
                    ],
                    customer=CustomerInOrder(
                        id=order.customer.id,
                        username=order.customer.username,
                        email=order.customer.email
                    ) if order.customer else None,
                    restaurant=RestaurantInOrder(
                        id=order.restaurant.id,
                        name=order.restaurant.name,
                        cuisine=order.restaurant.cuisine,
                        address=order.restaurant.address
                    ) if order.restaurant else None
                )
                result.append(order_response)
            except Exception as e:
                with open('/tmp/order_debug.txt', 'a') as f:
                    f.write(f"\nError on order {order.id}: {str(e)}\n")
                    import traceback
                    f.write(traceback.format_exc())

        return result

    return []



@router.get("/{order_id}", response_model=OrderResponse)
def get_order(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    order = order_service.get_order_by_id(db, order_id)

    if order is None:
        raise ResourceNotFound(
            "Order not found",
            "ORDER_NOT_FOUND"
        )

    if current_user.role == "admin":
        return order

    if current_user.role == "customer":
        if order.customer_id != current_user.id:
            from app.exceptions import PermissionDenied
            raise PermissionDenied(
                "You can view only your own orders",
                "ORDER_ACCESS_DENIED"
            )
        return order

    if current_user.role == "restaurant_owner":
        from app.services.restaurant_service import get_owned_restaurant

        get_owned_restaurant(
            db,
            order.restaurant_id,
            current_user.id
        )
        return order

    from app.exceptions import PermissionDenied
    raise PermissionDenied(
        "You do not have permission to view this order",
        "ORDER_ACCESS_DENIED"
    )



@router.post("/{order_id}/cancel", response_model=OrderResponse)
def cancel_order(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("customer"))
):
    return order_service.cancel_order(
        db,
        order_id,
        current_user.id
    )

@router.post("/{order_id}/status", response_model=OrderResponse)
def update_order_status(
    order_id: int,
    status_data: OrderStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("restaurant_owner")
    )
):
    return order_service.update_order_status(
        db,
        order_id,
        current_user.id,
        status_data.status
    )